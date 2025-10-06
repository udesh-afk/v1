import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  retries: 0,
  use: { 
    baseURL: process.env.BASE_URL ?? 'http://localhost:8001' 
  },
  webServer: {
    command: 'php artisan serve --port=8001',
    url: 'http://localhost:8001',
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    { 
      name: 'chromium', 
      use: { ...devices['Desktop Chrome'] } 
    }
  ],
});
