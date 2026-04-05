/**
 * @astro/eslint-config/node
 *
 * ESLint configuration for Node.js backend projects.
 */

import base from './base.mjs';

/** @type {import('eslint').Linter.FlatConfig[]} */
export default [
  ...base,
  {
    files: ['**/*.ts'],
    rules: {
      // Node.js specific
      'no-process-env': 'off',
      'no-process-exit': 'off',

      // Allow console in backend
      'no-console': 'off',

      // Async/await
      'require-await': 'warn',
      'no-return-await': 'warn',

      // Error handling
      'no-throw-literal': 'error',
    },
  },
];
