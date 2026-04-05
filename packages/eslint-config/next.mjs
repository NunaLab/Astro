/**
 * @astro/eslint-config/next
 *
 * ESLint configuration for Next.js projects.
 */

import react from './react.mjs';

/** @type {import('eslint').Linter.FlatConfig[]} */
export default [
  ...react,
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      // Next.js specific
      '@next/next/no-html-link-for-pages': 'off',
      '@next/next/no-img-element': 'warn',

      // Allow require for Next.js config files
      '@typescript-eslint/no-var-requires': 'off',
    },
  },
  {
    // App Router pages and layouts
    files: ['**/app/**/*.tsx', '**/app/**/*.ts'],
    rules: {
      // Server components don't need 'use client'
      'react-hooks/rules-of-hooks': 'off',
    },
  },
];
