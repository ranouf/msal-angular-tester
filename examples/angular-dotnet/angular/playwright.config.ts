import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://127.0.0.1:43820', browserName: 'chromium' },
  webServer: [
    {
      command: 'dotnet run --project ../dotnet/TestHost/TestHost.csproj',
      url: 'http://127.0.0.1:43818/test-token?role=Reader',
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command:
        'npx ng serve angular-dotnet-example --configuration e2e --host 127.0.0.1 --port 43820',
      url: 'http://127.0.0.1:43820',
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
