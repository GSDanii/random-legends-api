import prettier from 'eslint-config-prettier';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const contexts = ['champion', 'user', 'community', 'player'];

const noParent = { regex: '(^|/)\\.\\.(/|$)', message: 'Use an alias instead of going up.' };
const noChild = { regex: '^\\./[^/]+/', message: 'Use an alias to go into another folder.' };

const noRootAlias = {
  regex: `^#/(${[...contexts, 'shared'].join('|')})(/|$)`,
  message: 'Use the alias of that folder.',
};
const noTestCode = { regex: '^#test/', message: 'Only specs can use test code.' };

const noGlobalFetch = {
  object: 'globalThis',
  property: 'fetch',
  message: 'External calls go through a wrapper.',
};

const noUnvalidatedInput = {
  selector: 'Decorator > CallExpression[callee.name=/^(Body|Query)$/][arguments.length=0]',
  message: 'Pass the validation pipe of its schema.',
};

const noPromiseChains = {
  selector: 'CallExpression[callee.property.name=/^(then|catch|finally)$/]',
  message: 'Use async/await.',
};

// A later block replaces the options of this rule, so each one repeats what still applies.
const restrict = (files, ...patterns) => ({
  files,
  rules: {
    'no-restricted-imports': ['error', { patterns: [noParent, noChild, noRootAlias, ...patterns] }],
  },
});

const boundary = (regex) => ({ regex, message: 'This import crosses a boundary.' });

const GETTER = '[\\w-]+/domain/service/[\\w-]+-getter\\.service$';

const otherContexts = (own) => {
  const others = contexts.filter((context) => context !== own);
  return {
    regex: `^#(?=(${others.join('|')})/)(?!${GETTER})`,
    message: 'Only the getter services of another context can be imported.',
  };
};

const layer = (files, allowed, outerFolders) => {
  const config = restrict(
    files,
    {
      regex: '^(?!\\.|node:|#)',
      message: 'Domain and application code cannot depend on frameworks or libraries.',
    },
    boundary(`^#(?!(${allowed.join('|')}))`),
    boundary(`^\\./(.*/)?(${outerFolders.join('|')})(/|$)`),
  );
  config.rules['no-restricted-properties'] = [
    'error',
    { object: 'process', property: 'env' },
    noGlobalFetch,
  ];
  // no-restricted-imports does not look at import().
  config.rules['no-restricted-syntax'] = ['error', 'ImportExpression', noPromiseChains];
  return config;
};

const contextRules = (context) => {
  const domain = [`${context}/domain/`, 'shared/domain/', GETTER];
  const application = [...domain, `${context}/application/`];
  return [
    restrict([`src/${context}/**/*.ts`], otherContexts(context), noTestCode),
    layer([`src/${context}/domain/**/*.ts`], domain, ['application', 'infrastructure']),
    layer([`src/${context}/application/**/*.ts`], application, ['infrastructure']),
    layer(
      [`src/${context}/application/**/*.spec.ts`],
      [...application, 'test/'],
      ['infrastructure'],
    ),
  ];
};

// Prettier keeps the line break after the brace but never adds it.
const objectNewline = {
  meta: {
    type: 'layout',
    fixable: 'whitespace',
    schema: [{ type: 'integer' }],
    messages: { expand: 'Write each key of this object on its own line.' },
  },
  create: (context) => ({
    ObjectExpression(node) {
      const [first] = node.properties;
      const pairs = node.properties.filter(
        ({ type, shorthand }) => type === 'Property' && !shorthand,
      );
      if (!first || pairs.length < context.options[0]) return;
      const brace = context.sourceCode.getFirstToken(node);
      const next = context.sourceCode.getTokenAfter(brace, { includeComments: true });
      if (brace.loc.end.line !== next.loc.start.line) return;
      context.report({
        node,
        messageId: 'expand',
        fix: (fixer) => fixer.insertTextAfter(brace, '\n'),
      });
    },
  }),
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
      '@typescript-eslint/no-restricted-types': [
        'error',
        { types: { unknown: 'Name the type that is expected.' } },
      ],
      'no-restricted-syntax': ['error', noPromiseChains, noUnvalidatedInput],
    },
  },
  {
    files: ['**/*.ts'],
    plugins: { local: { rules: { 'object-newline': objectNewline } } },
    rules: { 'local/object-newline': ['error', 2] },
  },
  {
    files: ['src/*/infrastructure/config/schema/*.ts'],
    rules: { 'local/object-newline': ['error', 1] },
  },
  {
    files: ['src/**/*.ts'],
    rules: {
      '@typescript-eslint/promise-function-async': ['error', { checkArrowFunctions: false }],
      '@typescript-eslint/return-await': ['error', 'always'],
    },
  },
  restrict(['**/*.ts']),
  restrict(['src/**/*.ts'], noTestCode),
  restrict(['src/**/*.spec.ts']),
  {
    files: ['src/**/*.ts'],
    rules: {
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: 'External calls go through a wrapper.' },
      ],
      'no-restricted-properties': ['error', noGlobalFetch],
      // A separate rule, so the blocks below do not replace it.
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^(axios|@nestjs/axios)(/|$)',
              message: 'External calls go through a wrapper.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*-wrapper.ts', 'src/**/*.module.ts'],
    rules: { '@typescript-eslint/no-restricted-imports': 'off' },
  },
  restrict(
    ['src/shared/**/*.ts'],
    boundary(`^#(${[...contexts, 'test', '/commands'].join('|')})/`),
  ),
  layer(['src/shared/domain/**/*.ts'], ['shared/domain/'], ['infrastructure']),
  ...contexts.flatMap(contextRules),
  {
    files: ['**/*.{js,mjs}'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: { module: 'writable' } },
  },
  prettier,
);
