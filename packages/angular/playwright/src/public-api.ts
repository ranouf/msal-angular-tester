import type { AccountInfo } from '@azure/msal-browser';

export interface PlaywrightMsalOptions {
  account?: AccountInfo;
  token?: string;
  tokenUrl?: string;
}

export interface InitScriptPage {
  addInitScript(
    script: (options: PlaywrightMsalOptions) => void,
    options: PlaywrightMsalOptions,
  ): Promise<unknown>;
}

/** Call before page.goto; the application e2e provider reads this value at bootstrap. */
export async function installMsalTesting(
  page: InitScriptPage,
  options: PlaywrightMsalOptions,
): Promise<void> {
  await page.addInitScript((scenario) => {
    Object.defineProperty(window, '__msalAngularTester', { value: scenario, configurable: true });
  }, options);
}
