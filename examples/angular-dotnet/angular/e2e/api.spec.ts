import { test, expect } from '@playwright/test';
import { installMsalTesting } from '../../../../packages/angular/playwright/src/public-api';

for (const scenario of [
  { role: 'Reader', adminStatus: 403 },
  { role: 'Admin', adminStatus: 200 },
]) {
  test(`${scenario.role} token reaches the real API`, async ({ page }) => {
    await installMsalTesting(page, {
      account: {
        homeAccountId: `${scenario.role}-home`,
        localAccountId: `${scenario.role}-local`,
        environment: 'login.microsoftonline.com',
        tenantId: 'example-tenant',
        username: `${scenario.role.toLowerCase()}@example.invalid`,
        idTokenClaims: {},
      },
      tokenUrl: `/test-token?role=${scenario.role}`,
    });

    await page.goto('/');
    await page.goto('/protected');
    await expect(page.getByRole('heading', { name: 'Protected' })).toBeVisible();

    const [privateResponse] = await Promise.all([
      page.waitForResponse((response) => response.url().includes('/api/private')),
      page.getByRole('button', { name: 'Call private API' }).click(),
    ]);
    expect(privateResponse.status()).toBe(200);
    await expect(page.getByTestId('private-result')).toHaveText('Hello, Example User');

    const [adminResponse] = await Promise.all([
      page.waitForResponse((response) => response.url().includes('/api/admin')),
      page.getByRole('button', { name: 'Call admin API' }).click(),
    ]);
    expect(adminResponse.status()).toBe(scenario.adminStatus);
    await expect(page.getByTestId('admin-result')).toHaveText(
      scenario.adminStatus === 200 ? 'Admin access granted' : 'HTTP 403',
    );
  });
}
