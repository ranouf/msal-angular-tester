import { provideMsalTesting, createTestAccount, type TokenSource } from 'msal-angular-tester';

declare global {
  interface Window {
    __msalAngularTester?: {
      account?: ReturnType<typeof createTestAccount>;
      token?: string;
      tokenUrl?: string;
    };
  }
}

const scenario = window.__msalAngularTester;
const tokenSource: TokenSource = scenario?.tokenUrl
  ? { url: scenario.tokenUrl }
  : (scenario?.token ?? 'example-token');
export const authProviders = [provideMsalTesting({ account: scenario?.account, tokenSource })];
