import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import prettier from 'eslint-config-prettier';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const modulesDir = join(import.meta.dirname, 'src/modules');
const contexts = existsSync(modulesDir) ? readdirSync(modulesDir) : [];

// Inner layers may only import relative paths (and Node built-ins) that stay on allowed layers.
const boundaries = (files, forbiddenSegments, levelsToSrc) => ({
  files,
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            regex: '^(?!\\.|node:)',
            message: 'Domain and application code cannot depend on frameworks or libraries.',
          },
          {
            regex: `^\\..*/(${forbiddenSegments.join('|')})(/|$)`,
            message: 'This import crosses an architecture boundary.',
          },
          {
            regex: `^(\\.\\./){${levelsToSrc},}(?!\\.\\./|building-blocks/)`,
            message: 'Only building-blocks can be imported from outside the module.',
          },
        ],
      },
    ],
    'no-restricted-properties': ['error', { object: 'process', property: 'env' }],
  },
});

const outerLayers = ['infrastructure', 'http', 'config', 'database'];

const layerRules = (scope, otherContexts, levelsToSrc) => [
  boundaries(
    [`${scope}/domain/**/*.ts`],
    [...outerLayers, 'application', ...otherContexts],
    levelsToSrc,
  ),
  boundaries([`${scope}/application/**/*.ts`], [...outerLayers, ...otherContexts], levelsToSrc),
];

export default defineConfig(
  { ignores: ['dist/', 'coverage/'] },
  tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
    },
  },
  ...layerRules('src/building-blocks', ['modules'], 2),
  ...contexts.flatMap((context) =>
    layerRules(
      `src/modules/${context}`,
      ['modules', ...contexts.filter((other) => other !== context)],
      3,
    ),
  ),
  {
    files: ['**/*.{js,mjs}'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: { module: 'writable' } },
  },
  prettier,
);
