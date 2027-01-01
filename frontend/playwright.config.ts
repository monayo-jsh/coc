import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  use: { baseURL: 'http://127.0.0.1:4173', locale: 'ko-KR', timezoneId: 'Asia/Seoul' },
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 800 } } },
    { name: 'pc', use: { viewport: { width: 1200, height: 800 } } },
  ],
  webServer: { command: 'npx vite --host 127.0.0.1 --port 4173 --strictPort', url: 'http://127.0.0.1:4173', reuseExistingServer: true },
});
