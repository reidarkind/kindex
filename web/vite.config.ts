import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const motor = fileURLToPath(new URL('../motor/src/', import.meta.url));

export default defineConfig({
  base: process.env.KINDEX_BASE ?? '/kindex/',
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@kindex\/motor$/, replacement: `${motor}index.ts` },
      { find: /^@kindex\/motor\/(.*)$/, replacement: `${motor}$1` },
    ],
  },
  server: { fs: { allow: ['..'] } },
  build: { chunkSizeWarningLimit: 1500 },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/oppsett.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    testTimeout: 20000,
  },
});
