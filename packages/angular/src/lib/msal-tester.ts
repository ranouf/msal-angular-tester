import {
  Injectable,
  inject,
  makeEnvironmentProviders,
  type EnvironmentProviders,
} from '@angular/core';
import { MSAL_INSTANCE } from '@azure/msal-angular';
import {
  EventType,
  InteractionRequiredAuthError,
  InteractionType,
  LogLevel,
  Logger,
  type AccountInfo,
  type AuthenticationResult,
  type Configuration,
  type EventCallbackFunction,
  type EventMessage,
  type IPublicClientApplication,
  type EventPayload,
} from '@azure/msal-browser';

export type TokenSource = string | (() => string | Promise<string>) | { url: string };
export interface MsalTestingOptions {
  configuration?: Configuration;
  account?: AccountInfo;
  tokenSource?: TokenSource;
}

const defaultConfiguration: Configuration = {
  auth: { clientId: 'msal-angular-tester' },
};

export function createTestAccount(overrides: Partial<AccountInfo> = {}): AccountInfo {
  return {
    homeAccountId: 'test-home-account',
    localAccountId: 'test-local-account',
    environment: 'login.microsoftonline.com',
    tenantId: 'test-tenant',
    username: 'tester@example.invalid',
    name: 'Test User',
    idTokenClaims: {},
    ...overrides,
  };
}

export function createAuthenticationResult(
  account: AccountInfo = createTestAccount(),
  overrides: Partial<AuthenticationResult> = {},
): AuthenticationResult {
  return {
    authority: 'https://login.microsoftonline.com/test-tenant',
    uniqueId: account.localAccountId,
    tenantId: account.tenantId,
    scopes: ['User.Read'],
    account,
    idToken: 'test-id-token',
    idTokenClaims: account.idTokenClaims ?? {},
    accessToken: 'test-access-token',
    fromCache: false,
    expiresOn: new Date(Date.now() + 3_600_000),
    tokenType: 'Bearer',
    correlationId: 'msal-angular-tester',
    ...overrides,
  };
}

@Injectable()
export class MsalTester {
  readonly instance = inject(MSAL_INSTANCE);

  private get client(): TestPublicClientApplication {
    return this.instance as unknown as TestPublicClientApplication;
  }

  isLoggedIn(account: AccountInfo = createTestAccount()): void {
    this.client.setTestAccount(account);
  }
  isLoggedOut(): void {
    this.client.setTestAccount(null);
  }
  setAccounts(
    accounts: AccountInfo[],
    activeAccount: AccountInfo | null = accounts[0] ?? null,
  ): void {
    this.client.setTestAccounts(accounts, activeAccount);
  }
  loginSucceeds(account: AccountInfo = createTestAccount()): void {
    this.client.setLoginOutcome(account);
  }
  loginFails(error: Error = new Error('Test login failed')): void {
    this.client.setLoginOutcome(error);
  }
  acquireTokenSucceeds(source: TokenSource): void {
    this.client.setTokenOutcome(source);
  }
  acquireTokenRequiresInteraction(): void {
    this.client.setTokenOutcome(
      new InteractionRequiredAuthError('interaction_required', 'msal-angular-tester'),
    );
  }
  acquireTokenFails(error: Error): void {
    this.client.setTokenOutcome(error);
  }
  tokenExpires(): void {
    this.client.expireToken();
  }
  logoutSucceeds(): void {
    this.client.setLogoutOutcome();
  }
}

export function provideMsalTesting(options: MsalTestingOptions = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: MSAL_INSTANCE, useFactory: () => createTestPublicClientApplication(options) },
    MsalTester,
  ]);
}

type Callback = { id: string; callback: EventCallbackFunction };

export class TestPublicClientApplication {
  private readonly configuration: Configuration;
  private accounts: AccountInfo[] = [];
  private activeAccount: AccountInfo | null = null;
  private callbacks: Callback[] = [];
  private nextCallbackId = 0;
  private loginOutcome: AccountInfo | Error | undefined;
  private tokenOutcome: TokenSource | Error | undefined;
  private tokenExpired = false;
  private cachedToken: AuthenticationResult | undefined;
  private logger: Logger | undefined;
  private redirectResult: AuthenticationResult | null = null;

  constructor(options: MsalTestingOptions = {}) {
    this.configuration = options.configuration ?? defaultConfiguration;
    if (options.account) this.setTestAccount(options.account);
    if (options.tokenSource) this.setTokenOutcome(options.tokenSource);
  }

  setTestAccount(account: AccountInfo | null): void {
    this.setTestAccounts(account ? [account] : [], account);
  }
  setTestAccounts(
    accounts: AccountInfo[],
    activeAccount: AccountInfo | null = accounts[0] ?? null,
  ): void {
    this.accounts = [...accounts];
    this.setActiveAccount(activeAccount);
  }
  setLoginOutcome(outcome: AccountInfo | Error): void {
    this.loginOutcome = outcome;
  }
  setTokenOutcome(outcome: TokenSource | Error): void {
    this.tokenOutcome = outcome;
    this.cachedToken = undefined;
  }
  expireToken(): void {
    this.tokenExpired = true;
  }
  setLogoutOutcome(): void {
    /* The next logout succeeds. */
  }

  private emit(
    eventType: EventType,
    interactionType: InteractionType | null = null,
    payload: EventPayload = null,
    error: Error | null = null,
  ): void {
    const message: EventMessage = {
      eventType,
      interactionType,
      payload,
      error,
      correlationId: 'msal-angular-tester',
      timestamp: Date.now(),
    };
    for (const { callback } of [...this.callbacks]) callback(message);
  }

  async initialize(): Promise<void> {
    this.emit(EventType.INITIALIZE_START);
    this.emit(EventType.INITIALIZE_END);
  }
  initializeWrapperLibrary(): void {
    /* Required by the real MsalService constructor. */
  }
  async handleRedirectPromise(): Promise<AuthenticationResult | null> {
    this.emit(EventType.HANDLE_REDIRECT_START, InteractionType.Redirect);
    const result = this.redirectResult;
    this.redirectResult = null;
    this.emit(EventType.HANDLE_REDIRECT_END, InteractionType.Redirect, result);
    return result;
  }
  private async login(interactionType: InteractionType): Promise<AuthenticationResult> {
    this.emit(EventType.ACQUIRE_TOKEN_START, interactionType);
    if (this.loginOutcome instanceof Error) {
      this.emit(EventType.ACQUIRE_TOKEN_FAILURE, interactionType, null, this.loginOutcome);
      throw this.loginOutcome;
    }
    const account = this.loginOutcome ?? createTestAccount();
    this.setTestAccount(account);
    const result = createAuthenticationResult(account);
    this.emit(EventType.ACQUIRE_TOKEN_SUCCESS, interactionType, result);
    this.emit(EventType.LOGIN_SUCCESS, interactionType, result);
    return result;
  }
  loginPopup(): Promise<AuthenticationResult> {
    return this.login(InteractionType.Popup);
  }
  async loginRedirect(): Promise<void> {
    this.redirectResult = await this.login(InteractionType.Redirect);
  }
  async ssoSilent(): Promise<AuthenticationResult> {
    return this.login(InteractionType.Silent);
  }

  private async token(
    scopes: string[] | undefined,
    interactionType: InteractionType,
  ): Promise<AuthenticationResult> {
    this.emit(EventType.ACQUIRE_TOKEN_START, interactionType);
    try {
      if (this.tokenOutcome instanceof Error) throw this.tokenOutcome;
      const account = this.activeAccount ?? this.accounts[0];
      if (!account) throw new InteractionRequiredAuthError('no_account', 'msal-angular-tester');
      if (!this.cachedToken || this.tokenExpired || interactionType !== InteractionType.Silent) {
        const source = this.tokenOutcome ?? 'test-access-token';
        let accessToken: string;
        if (typeof source === 'string') accessToken = source;
        else if (typeof source === 'function') accessToken = await source();
        else {
          const response = await fetch(source.url);
          if (!response.ok) throw new Error(`Token endpoint returned ${response.status}`);
          accessToken = await response.text();
        }
        this.cachedToken = createAuthenticationResult(account, {
          accessToken,
          scopes: scopes ?? ['User.Read'],
        });
        this.tokenExpired = false;
      }
      this.emit(EventType.ACQUIRE_TOKEN_SUCCESS, interactionType, this.cachedToken);
      return this.cachedToken;
    } catch (error) {
      const failure = error instanceof Error ? error : new Error(String(error));
      this.emit(EventType.ACQUIRE_TOKEN_FAILURE, interactionType, null, failure);
      throw failure;
    }
  }
  acquireTokenSilent(request: { scopes: string[] }): Promise<AuthenticationResult> {
    return this.token(request.scopes, InteractionType.Silent);
  }
  acquireTokenPopup(request: { scopes: string[] }): Promise<AuthenticationResult> {
    return this.token(request.scopes, InteractionType.Popup);
  }
  async acquireTokenRedirect(request: { scopes: string[] }): Promise<void> {
    this.redirectResult = await this.token(request.scopes, InteractionType.Redirect);
  }
  private async logout(interactionType: InteractionType): Promise<void> {
    this.emit(EventType.LOGOUT_START, interactionType);
    this.setTestAccount(null);
    this.cachedToken = undefined;
    this.emit(EventType.LOGOUT_SUCCESS, interactionType);
    this.emit(EventType.LOGOUT_END, interactionType);
  }
  logoutPopup(): Promise<void> {
    return this.logout(InteractionType.Popup);
  }
  logoutRedirect(): Promise<void> {
    return this.logout(InteractionType.Redirect);
  }
  getAllAccounts(): AccountInfo[] {
    return [...this.accounts];
  }
  getAccount(filter: Partial<AccountInfo>): AccountInfo | null {
    return (
      this.accounts.find((account) =>
        Object.entries(filter).every(([key, value]) => account[key as keyof AccountInfo] === value),
      ) ?? null
    );
  }
  getAccountByHomeId(id: string): AccountInfo | null {
    return this.getAccount({ homeAccountId: id });
  }
  getAccountByLocalId(id: string): AccountInfo | null {
    return this.getAccount({ localAccountId: id });
  }
  getAccountByUsername(username: string): AccountInfo | null {
    return this.getAccount({ username });
  }
  getActiveAccount(): AccountInfo | null {
    return this.activeAccount;
  }
  setActiveAccount(account: AccountInfo | null): void {
    this.activeAccount = account;
    this.cachedToken = undefined;
    this.emit(EventType.ACTIVE_ACCOUNT_CHANGED, null, account);
  }
  addEventCallback(callback: EventCallbackFunction): string {
    const id = String(++this.nextCallbackId);
    this.callbacks.push({ id, callback });
    return id;
  }
  removeEventCallback(id: string): void {
    this.callbacks = this.callbacks.filter((item) => item.id !== id);
  }
  enableAccountStorageEvents(): void {
    /* Storage events are unnecessary in a single test context. */
  }
  disableAccountStorageEvents(): void {
    /* Storage events are unnecessary in a single test context. */
  }
  getLogger(): Logger {
    if (!this.logger) {
      this.logger = new Logger({ logLevel: LogLevel.Error, loggerCallback: () => undefined });
    }
    return this.logger;
  }
  setLogger(logger: Logger): void {
    this.logger = logger;
  }
  setNavigationClient(): void {
    /* No real navigation in the test client. */
  }
  getConfiguration(): Configuration {
    return this.configuration;
  }
}

export function createTestPublicClientApplication(
  options: MsalTestingOptions = {},
): IPublicClientApplication {
  const client = new TestPublicClientApplication(options);
  return new Proxy(client, {
    get(target, property, receiver) {
      if (property in target) return Reflect.get(target, property, receiver);
      if (typeof property === 'symbol' || property === 'then' || property === 'ngOnDestroy')
        return undefined;
      return () => {
        throw new Error(`${String(property)} is not supported by msal-angular-tester`);
      };
    },
  }) as unknown as IPublicClientApplication;
}
