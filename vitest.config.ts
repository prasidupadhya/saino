import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    // Some tests walk every possible chain, which is slow on a busy machine.
    testTimeout: 30000
  }
});
