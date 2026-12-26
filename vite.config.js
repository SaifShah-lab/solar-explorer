import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  root: 'client',
  build: { outDir: '../dist', emptyOutDir: true, chunkSizeWarningLimit: 900 },
  test: {
    root: '.',
    include: ['tests/{unit,integration}/**/*.test.{js,jsx}'],
    coverage: {
      include: ['server/**/*.js', 'client/src/**/*.{js,jsx}'],
      // The 3D files need a graphics card, so Playwright tests them in a real browser.
      exclude: ['client/src/scene.js', 'client/src/textures.js', 'client/src/SpaceScene.jsx'],
      reporter: ['text', 'html'],
      thresholds: { statements: 80, branches: 80, functions: 80, lines: 80 },
    },
  },
});
