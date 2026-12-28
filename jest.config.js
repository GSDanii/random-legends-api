/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  rootDir: 'src',
  testRegex: '\\.spec\\.ts$',
  moduleNameMapper: {
    '^#/(.*)$': '<rootDir>/$1',
    '^#shared/(.*)$': '<rootDir>/shared/$1',
    '^#champion/(.*)$': '<rootDir>/champion/$1',
    '^#user/(.*)$': '<rootDir>/user/$1',
    '^#community/(.*)$': '<rootDir>/community/$1',
    '^#player/(.*)$': '<rootDir>/player/$1',
    '^#test/(.*)$': '<rootDir>/../test/$1',
  },
  transform: { '^.+\\.ts$': 'ts-jest' },
};
