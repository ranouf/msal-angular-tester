import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: 'http://127.0.0.1:43817', browserName: 'chromium' },
  webServer: [
    {
      command: 'node scripts/test-api.mjs',
      url: 'http://127.0.0.1:43818/test-token',
      reuseExistingServer: false,
    },
    {
      command: 'npx ng serve example --configuration e2e --host 127.0.0.1 --port 43817',
      url: 'http://127.0.0.1:43817',
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
