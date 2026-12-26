import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

export default defineConfig(
  // Gli ultimi tre sono la sincronizzazione, da non toccare per ora
  globalIgnores([
    'build',
    'coverage',
    'playwright-report',
    'test-results',
    'src/services',
    'src/context/BackendContext.jsx',
    'src/pages/ImpostazioniBackend.jsx',
  ]),
  js.configs.recommended,
  ts.configs.recommended,
  {
    plugins: { 'react-hooks': reactHooks },
    rules: { 'react-hooks/rules-of-hooks': 'error', 'react-hooks/exhaustive-deps': 'error' },
  },
  {
    files: ['src/**/*.ts'],
    extends: [ts.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
  },
  prettier,
  {
    files: ['**/*.{js,jsx,mjs,ts,tsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.serviceworker, ...globals.node } },
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  // Se una funzione o un file cresce troppo, va diviso
  {
    files: ['src/**'],
    ignores: ['**/*.test.*'],
    rules: {
      complexity: ['error', 12],
      'max-depth': ['error', 3],
      'max-lines': ['error', { max: 250, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 120, skipBlankLines: true, skipComments: true }],
    },
  },
  { files: ['src/**/*.test.*', 'src/utils/testUtils.jsx'], languageOptions: { globals: globals.vitest } },
);
