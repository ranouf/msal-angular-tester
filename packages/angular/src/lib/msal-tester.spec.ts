import { TestBed } from '@angular/core/testing';
import { MsalBroadcastService, MsalService } from '@azure/msal-angular';
import {
  EventType,
  InteractionRequiredAuthError,
  InteractionStatus,
  InteractionType,
} from '@azure/msal-browser';
import { firstValueFrom } from 'rxjs';
import {
  createTestAccount,
  createTestPublicClientApplication,
  MsalTester,
  provideMsalTesting,
} from './msal-tester';

describe('MsalTester', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideMsalTesting(), MsalService, MsalBroadcastService],
    }),
  );

  it('drives account and login scenarios through the real MsalService', async () => {
    const tester = TestBed.inject(MsalTester);
    const service = TestBed.inject(MsalService);
    const account = createTestAccount({ username: 'one@example.invalid' });
    tester.isLoggedIn(account);
    expect(service.instance.getAllAccounts()[0]?.username).toBe(account.username);
    tester.isLoggedOut();
    expect(service.instance.getAllAccounts()).toHaveLength(0);
    tester.loginSucceeds(account);
    expect((await firstValueFrom(service.loginPopup())).account.username).toBe(account.username);
    tester.loginFails(new Error('denied'));
    await expect(firstValueFrom(service.loginPopup())).rejects.toThrow('denied');
  });

  it('handles token success, expiry, interaction and failure', async () => {
    const tester = TestBed.inject(MsalTester);
    const service = TestBed.inject(MsalService);
    tester.isLoggedIn();
    let generation = 0;
    tester.acquireTokenSucceeds(() => `token-${++generation}`);
    const request = { scopes: ['api.read'] };
    expect((await firstValueFrom(service.acquireTokenSilent(request))).accessToken).toBe('token-1');
    expect((await firstValueFrom(service.acquireTokenSilent(request))).accessToken).toBe('token-1');
    tester.tokenExpires();
    expect((await firstValueFrom(service.acquireTokenSilent(request))).accessToken).toBe('token-2');
    tester.acquireTokenRequiresInteraction();
    await expect(firstValueFrom(service.acquireTokenSilent(request))).rejects.toBeInstanceOf(
      InteractionRequiredAuthError,
    );
    tester.acquireTokenFails(new Error('failed'));
    await expect(firstValueFrom(service.acquireTokenSilent(request))).rejects.toThrow('failed');
  });

  it('emits ordered MSAL events and returns to None', async () => {
    const tester = TestBed.inject(MsalTester);
    const service = TestBed.inject(MsalService);
    const broadcast = TestBed.inject(MsalBroadcastService);
    const events: string[] = [];
    const statuses: InteractionStatus[] = [];
    service.instance.addEventCallback((event) => events.push(event.eventType));
    const subscription = broadcast.inProgress$.subscribe((status) => statuses.push(status));
    tester.loginSucceeds();
    await firstValueFrom(service.loginPopup());
    expect(events).toContain(EventType.LOGIN_SUCCESS);
    expect(events.indexOf(EventType.ACQUIRE_TOKEN_START)).toBeLessThan(
      events.indexOf(EventType.LOGIN_SUCCESS),
    );
    expect(statuses.at(-1)).toBe(InteractionStatus.None);
    tester.logoutSucceeds();
    await firstValueFrom(service.logoutPopup());
    expect(events.slice(-3)).toEqual([
      EventType.ACTIVE_ACCOUNT_CHANGED,
      EventType.LOGOUT_SUCCESS,
      EventType.LOGOUT_END,
    ]);
    expect(service.instance.getAllAccounts()).toHaveLength(0);
    subscription.unsubscribe();
  });

  it('rejects unsupported methods explicitly', () => {
    const client = createTestPublicClientApplication();
    expect(() => client.addPerformanceCallback(() => undefined)).toThrow(
      'not supported by msal-angular-tester',
    );
  });

  it('supports account lookup, callbacks, and redirect handling', async () => {
    const tester = TestBed.inject(MsalTester);
    const client = TestBed.inject(MsalService).instance;
    const account = createTestAccount({ homeAccountId: 'home-2', username: 'two@example.invalid' });
    const events: Array<{ type: string; interaction: InteractionType | null }> = [];
    const callbackId = client.addEventCallback((message) =>
      events.push({ type: message.eventType, interaction: message.interactionType }),
    );
    tester.isLoggedIn(account);
    expect(client.getAccount({ homeAccountId: 'home-2' })?.username).toBe(account.username);
    expect(client.getAccount({ username: account.username })?.homeAccountId).toBe('home-2');
    expect(client.getActiveAccount()?.homeAccountId).toBe('home-2');
    tester.loginSucceeds(account);
    await client.loginRedirect();
    expect((await client.handleRedirectPromise())?.account.homeAccountId).toBe('home-2');
    expect(
      events.some(
        (event) =>
          event.type === EventType.HANDLE_REDIRECT_START &&
          event.interaction === InteractionType.Redirect,
      ),
    ).toBe(true);
    if (callbackId) client.removeEventCallback(callbackId);
    const count = events.length;
    await client.logoutPopup();
    expect(events).toHaveLength(count);
  });

  it('keeps multiple accounts and issues a token for the active account', async () => {
    const tester = TestBed.inject(MsalTester);
    const client = TestBed.inject(MsalService).instance;
    const first = createTestAccount({ homeAccountId: 'first', username: 'first@example.invalid' });
    const second = createTestAccount({
      homeAccountId: 'second',
      username: 'second@example.invalid',
    });
    tester.setAccounts([first, second]);
    expect(client.getAllAccounts().map((account) => account.username)).toEqual([
      first.username,
      second.username,
    ]);
    expect(client.getActiveAccount()?.username).toBe(first.username);
    expect((await client.acquireTokenSilent({ scopes: ['api.read'] })).account.username).toBe(
      first.username,
    );
    client.setActiveAccount(second);
    expect((await client.acquireTokenSilent({ scopes: ['api.read'] })).account.username).toBe(
      second.username,
    );
  });
});
