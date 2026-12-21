import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://127.0.0.1:43819', browserName: 'chromium' },
  webServer: {
    command: 'npx ng serve angular-example --configuration e2e --host 127.0.0.1 --port 43819',
    url: 'http://127.0.0.1:43819',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
