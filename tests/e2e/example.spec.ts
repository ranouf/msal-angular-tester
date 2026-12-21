import { test, expect } from '@playwright/test';
import { installMsalTesting } from '../../packages/angular/playwright/src/public-api';

test('uses the real guard with a test account', async ({ page }) => {
  await installMsalTesting(page, {
    account: {
      homeAccountId: 'e2e-home',
      localAccountId: 'e2e-local',
      environment: 'login.microsoftonline.com',
      tenantId: 'e2e-tenant',
      username: 'e2e@example.invalid',
      name: 'E2E',
      idTokenClaims: {},
    },
    tokenUrl: '/test-token',
  });
  await page.goto('/protected');
  await expect(page.getByRole('heading', { name: 'Protected' })).toBeVisible();
  const [response] = await Promise.all([
    page.waitForResponse((response) => response.url().includes('/api/private')),
    page.getByRole('button', { name: 'Call API' }).click(),
  ]);
  expect(response.status()).toBe(200);
  expect(await response.text()).toBe('Real API accepted token');
  await expect(page.getByText('Real API accepted token')).toBeVisible();
  await page.goto('/');
  await page.goto('/protected');
  await expect(page.getByRole('heading', { name: 'Protected' })).toBeVisible();
  const [secondResponse] = await Promise.all([
    page.waitForResponse((response) => response.url().includes('/api/private')),
    page.getByRole('button', { name: 'Call API' }).click(),
  ]);
  expect(secondResponse.status()).toBe(200);
});
