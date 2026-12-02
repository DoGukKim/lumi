// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const simpleImportSort = require('eslint-plugin-simple-import-sort');
const prettierConfig = require('eslint-config-prettier');
const globals = require('globals');

module.exports = defineConfig([
  {
    ignores: ['supabase/functions/**'],
  },
  expoConfig,
  // React Compiler 규칙 활성화 (app.config.ts의 reactCompiler: true와 일치)
  // eslint-plugin-react-hooks v7 recommended 기본값 사용
  {
    plugins: {
      'simple-import-sort': simpleImportSort,
    },
    rules: {
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
      'react/function-component-definition': [
        'error',
        {
          namedComponents: 'function-declaration',
          unnamedComponents: 'function-expression',
        },
      ],
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
    },
  },
  // 디자인 토큰 사용 규칙: 토큰 정의·테마 판정은 shared/config 안에서만 다룬다
  {
    files: ['src/**/*.{ts,tsx}', 'app/**/*.{ts,tsx}'],
    ignores: ['src/shared/config/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-native',
              importNames: ['useColorScheme'],
              message: '테마 판정은 @/shared/config의 useAppColorScheme을 사용하세요.',
            },
          ],
          patterns: [
            {
              group: ['@/shared/config', '@/shared/config/*', '**/config', '**/config/tokens*'],
              importNames: ['primitives'],
              message:
                'primitives는 토큰 정의 전용입니다. semantics 또는 components 토큰을 사용하세요.',
            },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "MemberExpression[property.name=/^(light|dark)$/][object.type='MemberExpression'][object.property.name=/^(color|elevation)$/][object.object.name='semantics']",
          message:
            'semantics.color/elevation의 light/dark에 직접 접근하지 마세요. useSemanticColor()·useElevation() 또는 components 토큰 + useComponentTokens()를 사용하세요.',
        },
      ],
    },
  },
  {
    files: ['jest-setup.js', '**/__tests__/**/*', '**/*.test.{js,jsx,ts,tsx}'],
    languageOptions: {
      globals: globals.jest,
    },
  },
  prettierConfig,
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    ignores: ['dist/*'],
  },
]);
