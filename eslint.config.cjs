const eslint = require('@eslint/js');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

module.exports = tseslint.config(
  {
    ignores: ['dist/**', '.angular/**', '.nx/**', 'coverage/**'],
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
    },
  },
  {
    files: ['apps/mfe*/src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@azure/msal-*', '**/host/**', '@workspace/lib-core/auth'],
              message:
                'Only the shell owns authentication. Read user information through AUTH_SESSION from @workspace/lib-core/auth-contracts.',
            },
          ],
        },
      ],
    },
  },
  // Library boundaries: each granular library may only depend on the ones below it,
  // so a change rebuilds only what really uses it.
  //   utils, auth-contracts  ->  depend on nothing in the workspace
  //   interceptors           ->  auth-contracts, utils (never auth or MSAL)
  //   auth                   ->  auth-contracts, utils
  {
    files: ['libs/lib-core/utils/src/**/*.ts', 'libs/lib-core/auth-contracts/src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@workspace/*', '@azure/*'],
              message: 'utils and auth-contracts must stay dependency-free.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['libs/lib-core/interceptors/src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          // `paths` are exact names; a pattern such as '@workspace/lib-core' would also
          // block every '@workspace/lib-core/*' library below it.
          paths: ['@workspace/lib-core', '@workspace/lib-ui'],
          patterns: [
            {
              group: ['@azure/*', '@workspace/lib-core/auth'],
              message: 'Interceptors use TOKEN_PROVIDER from auth-contracts, not the auth library.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['libs/lib-core/auth/src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: ['@workspace/lib-core', '@workspace/lib-ui'],
          patterns: [
            {
              group: ['@workspace/lib-core/interceptors'],
              message: 'auth may depend only on auth-contracts and utils.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
  },
);
