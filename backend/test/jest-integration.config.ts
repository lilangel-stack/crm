import path from 'node:path';
import type { Config } from 'jest';

const config: Config = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '..',
  testRegex: 'test/integration/.*\\.int-spec\\.ts$',
  transform: {
    '^.+\\.ts$': ['ts-jest', { tsconfig: path.resolve(__dirname, '..', 'tsconfig.json') }],
  },
  testEnvironment: 'node',
  testTimeout: 30000,
};

export default config;
