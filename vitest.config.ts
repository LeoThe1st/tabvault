import { defineConfig } from 'vitest/config';
import path from 'node:path';

// Отдельный конфиг: crxjs-плагин из vite.config.ts тестам не нужен.
export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') }
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts', 'scripts/**/*.test.mjs'],
    setupFiles: ['src/test/setup.ts']
  }
});
