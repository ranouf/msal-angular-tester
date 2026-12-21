import type { Page } from '@playwright/test';
import type { Disposable } from 'playwright-core';
import type { AccountInfo } from '@azure/msal-browser';
import { installMsalTesting } from '../../packages/angular/playwright/src/public-api';

export async function checkPlaywrightPage(page: Page, account: AccountInfo): Promise<void> {
  const disposable: Disposable = await installMsalTesting(page, { account, token: 'test-token' });
  await disposable.dispose();
}
