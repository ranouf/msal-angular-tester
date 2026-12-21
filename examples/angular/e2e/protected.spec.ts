import { test, expect } from '@playwright/test';
import { installMsalTesting } from '../../../packages/angular/playwright/src/public-api';

test('retains an opaque-token scenario across navigations', async ({ page }) => {
  await installMsalTesting(page, {
    account: {
      homeAccountId: 'angular-home',
      localAccountId: 'angular-local',
      environment: 'login.microsoftonline.com',
      tenantId: 'angular-tenant',
      username: 'reader@example.invalid',
      idTokenClaims: {},
    },
    token: 'opaque-angular-only-token',
  });
  await page.goto('/');
  await expect(page.getByText('reader@example.invalid')).toBeVisible();
  await page.goto('/protected');
  await expect(page.getByRole('heading', { name: 'Protected' })).toBeVisible();
  await expect(page.getByText('reader@example.invalid')).toBeVisible();
});
