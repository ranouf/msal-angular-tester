import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      '.angular/**',
      'out-tsc/**',
      'test-results/**',
      'examples/angular-dotnet/dotnet/**/bin/**',
      'examples/angular-dotnet/dotnet/**/obj/**',
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  ...angular.configs.tsRecommended,
  { files: ['**/*.ts'], processor: angular.processInlineTemplates },
  { files: ['**/*.html'], extends: [...angular.configs.templateRecommended] },
);
