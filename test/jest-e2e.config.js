/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  rootDir: '..',
  roots: ['<rootDir>/test'],
  testRegex: '\\.e2e-spec\\.ts$',
  moduleNameMapper: {
    '^#/(.*)$': '<rootDir>/src/$1',
    '^#shared/(.*)$': '<rootDir>/src/shared/$1',
    '^#champion/(.*)$': '<rootDir>/src/champion/$1',
    '^#user/(.*)$': '<rootDir>/src/user/$1',
    '^#community/(.*)$': '<rootDir>/src/community/$1',
    '^#player/(.*)$': '<rootDir>/src/player/$1',
    '^#test/(.*)$': '<rootDir>/test/$1',
  },
  transform: { '^.+\\.ts$': 'ts-jest' },
  setupFiles: ['<rootDir>/test/setup-env.ts'],
  // Every suite shares one database.
  maxWorkers: 1,
};
