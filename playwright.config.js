import { defineConfig } from '@playwright/test';

const port = 3300;
export default defineConfig({
  testDir: 'tests/e2e',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: `http://localhost:${port}`, screenshot: 'only-on-failure',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] } }, // 3D without a graphics card
  webServer: {
    command: 'npm run build && npm start',
    url: `http://localhost:${port}/api/health`,
    env: { PORT: String(port), DB_FILE: ':memory:', JWT_SECRET: 'e2e-only-secret' },
  },
});
