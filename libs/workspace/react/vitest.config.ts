import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    // The other specs in src/lib/test use jest and don't run.
    include: ['src/lib/test/tabShown.spec.tsx'],
  },
});
