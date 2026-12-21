import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import process from 'node:process';

const root = resolve(import.meta.dirname, '..');
const publicVersion = process.argv[2];
const packageSpec = publicVersion || join(root, 'dist', 'msal-angular-tester');
const temporary = await mkdtemp(join(tmpdir(), 'msal-angular-tester-consumer-'));
const run = (command, args) => {
  const result = spawnSync(command, args, {
    cwd: temporary,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.status !== 0) throw new Error(`${command} ${args.join(' ')} failed`);
};
try {
  await mkdir(join(temporary, 'src'));
  await writeFile(
    join(temporary, 'package.json'),
    JSON.stringify(
      {
        name: 'msal-angular-tester-consumer',
        private: true,
        version: '1.0.0',
        dependencies: {
          '@angular/common': '^22.3.0',
          '@angular/compiler': '^22.3.0',
          '@angular/core': '^22.3.0',
          '@angular/platform-browser': '^22.3.0',
          '@angular/router': '^22.3.0',
          '@azure/msal-angular': '^6.3.3',
          '@azure/msal-browser': '^5.30.0',
          rxjs: '^7.8.0',
          tslib: '^2.3.0',
          'msal-angular-tester': packageSpec,
        },
        devDependencies: {
          '@angular/build': '^22.3.1',
          '@angular/cli': '^22.3.1',
          '@angular/compiler-cli': '^22.3.0',
          '@playwright/test': '1.66.1',
          typescript: '~6.0.2',
        },
      },
      null,
      2,
    ),
  );
  await writeFile(
    join(temporary, 'angular.json'),
    JSON.stringify({
      version: 1,
      projects: {
        consumer: {
          projectType: 'application',
          root: '',
          sourceRoot: 'src',
          architect: {
            build: {
              builder: '@angular/build:application',
              options: {
                browser: 'src/main.ts',
                index: 'src/index.html',
                tsConfig: 'tsconfig.json',
              },
            },
          },
        },
      },
    }),
  );
  await writeFile(
    join(temporary, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        skipLibCheck: true,
        target: 'ES2022',
        module: 'preserve',
        moduleResolution: 'bundler',
        experimentalDecorators: true,
        lib: ['ES2022', 'DOM'],
      },
      angularCompilerOptions: { strictInjectionParameters: true },
      include: ['src/**/*.ts'],
    }),
  );
  await writeFile(
    join(temporary, 'src', 'index.html'),
    '<!doctype html><html><head><meta charset="utf-8"></head><body><app-root></app-root></body></html>',
  );
  await writeFile(
    join(temporary, 'src', 'main.ts'),
    `import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideMsalTesting, createTestAccount, MsalTester } from 'msal-angular-tester';
import { installMsalTesting } from 'msal-angular-tester/playwright';
import type { Page } from '@playwright/test';
import type { Disposable } from 'playwright-core';
import type { AccountInfo } from '@azure/msal-browser';
import { MsalService } from '@azure/msal-angular';
@Component({ selector: 'app-root', standalone: true, template: 'consumer' }) class App {}
void bootstrapApplication(App, { providers: [provideMsalTesting({account:createTestAccount()}), MsalService] });
void [installMsalTesting, MsalTester];
async function checkConsumerTypes(page: Page, account: AccountInfo, tester: MsalTester): Promise<void> {
  tester.setAccounts([account], account);
  const disposable: Disposable = await installMsalTesting(page, { account, token: 'test-token' });
  await disposable.dispose();
}
void checkConsumerTypes;
`,
  );
  run('npm', ['install', '--no-audit', '--no-fund']);
  run('npx', ['ng', 'build', 'consumer']);
} finally {
  await rm(temporary, { recursive: true, force: true });
}
