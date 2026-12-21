import type { AccountInfo } from '@azure/msal-browser';
import type { Disposable, Page } from 'playwright-core';

export interface PlaywrightMsalOptions {
  account?: AccountInfo;
  token?: string;
  tokenUrl?: string;
}

/** Call before page.goto; the application e2e provider reads this value at bootstrap. */
export async function installMsalTesting(
  page: Pick<Page, 'addInitScript'>,
  options: PlaywrightMsalOptions,
): Promise<Disposable> {
  return page.addInitScript((scenario: PlaywrightMsalOptions) => {
    Object.defineProperty(window, '__msalAngularTester', { value: scenario, configurable: true });
  }, options);
}
