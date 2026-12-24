export default {
  testTimeout: 30_000,
  testEnvironment: 'jest-environment-jsdom',
  workerIdleMemoryLimit: '512MB',
  transform: {
    '^.+\\.tsx?$': 'esbuild-jest',
  },
  testMatch: ['**/__tests__/**/*.ts?(x)', '**/?(*.)+(spec|test).ts?(x)'],
  modulePathIgnorePatterns: ['<rootDir>/\\.claude/', '<rootDir>/\\.worktrees/'],
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/\\.claude/', '<rootDir>/\\.worktrees/'],
  setupFilesAfterEnv: ['./jsdom.mocks.ts', './jest.react.ts'],
  moduleNameMapper: {
    '@mantine/(.*)': '<rootDir>/packages/@mantine/$1/src',
    '@mantine-tests/(.*)': '<rootDir>/packages/@mantine-tests/$1/src',
    '\\.(css)$': 'identity-obj-proxy',
    '(\\.+/.+)\\.js$': '$1',
  },
};
