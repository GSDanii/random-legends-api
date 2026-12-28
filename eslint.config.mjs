import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import prettier from 'eslint-config-prettier';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const modulesDir = join(import.meta.dirname, 'src/modules');
const contexts = existsSync(modulesDir) ? readdirSync(modulesDir) : [];

// Imports go down with ./ or start at src with #/, so a rule can read where each one leads.
const noParent = { regex: '(^|/)\\.\\.(/|$)', message: 'Import from #/ instead of going up.' };

// A later block replaces the options of this rule, so each one repeats what still applies.
const restrict = (files, ...patterns) => ({
  files,
  rules: { 'no-restricted-imports': ['error', { patterns: [noParent, ...patterns] }] },
});

// Inner layers import Node built-ins and the listed folders of src, nothing else.
const layer = (files, allowed, outerFolders) => {
  const config = restrict(
    files,
    {
      regex: '^(?!\\.|node:|#/)',
      message: 'Domain and application code cannot depend on frameworks or libraries.',
    },
    { regex: `^#/(?!(${allowed.join('|')})/)`, message: 'This import crosses a boundary.' },
    {
      regex: `^\\./(.*/)?(${outerFolders.join('|')})(/|$)`,
      message: 'This import crosses a boundary.',
    },
  );
  config.rules['no-restricted-properties'] = ['error', { object: 'process', property: 'env' }];
  // no-restricted-imports does not look at import().
  config.rules['no-restricted-syntax'] = ['error', 'ImportExpression'];
  return config;
};

const layerRules = (scope, own) => {
  const domain = ['building-blocks/domain', ...own.map((folder) => `${folder}/domain`)];
  const application = [
    'building-blocks/(domain|application)',
    ...own.map((folder) => `${folder}/(domain|application)`),
  ];
  return [
    layer([`${scope}/domain/**/*.ts`], domain, ['application', 'infrastructure', 'http']),
    layer([`${scope}/application/**/*.ts`], application, ['infrastructure', 'http']),
    // Specs also use the fakes of their module.
    ...own.map((folder) =>
      layer(
        [`${scope}/application/**/*.spec.ts`],
        [...application, `${folder}/testing`],
        ['infrastructure', 'http'],
      ),
    ),
  ];
};

const moduleRules = (context) => {
  const own = `modules/${context}`;
  return [
    restrict([`src/${own}/**/*.ts`], {
      regex: `^#/modules/(?!${context}/)`,
      message: 'A module cannot import the code of another one.',
    }),
    restrict(
      [`src/${own}/http/**/*.ts`],
      {
        regex: `^#/modules/(?!${context}/)`,
        message: 'A module cannot import the code of another one.',
      },
      {
        regex: `^#/modules/${context}/infrastructure/`,
        message: 'HTTP and infrastructure do not know each other.',
      },
    ),
    // The single way into another context: the contracts it publishes, and only for adapters.
    restrict(
      [`src/${own}/infrastructure/**/*.ts`],
      {
        regex: `^#/modules/(?!${context}/|[\\w-]+/application/contracts/[\\w-]+$)`,
        message: 'Only the application contracts of another module can be imported.',
      },
      {
        regex: `^#/modules/${context}/http/`,
        message: 'HTTP and infrastructure do not know each other.',
      },
    ),
    ...layerRules(`src/${own}`, [own]),
  ];
};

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
  restrict(['**/*.ts']),
  restrict(['src/building-blocks/**/*.ts'], {
    regex: '^#/(?!building-blocks/)',
    message: 'Building blocks know nothing about the application.',
  }),
  ...layerRules('src/building-blocks', []),
  ...contexts.flatMap(moduleRules),
  {
    files: ['**/*.{js,mjs}'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: { module: 'writable' } },
  },
  prettier,
);
