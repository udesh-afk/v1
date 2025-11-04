import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  retries: 0,
  use: { 
    baseURL: process.env.BASE_URL ?? process.env.PRODUCTION_URL ?? 'http://localhost:8000',
    screenshot: process.env.PRODUCTION_URL ? 'on' : 'only-on-failure', // Always screenshot in production
    video: process.env.PRODUCTION_URL ? 'on' : 'retain-on-failure', // Always record in production
    trace: process.env.PRODUCTION_URL ? 'on' : 'off', // Enable tracing in production
  },
  // webServer disabled - use existing server
  projects: [
    { 
      name: 'chromium', 
      use: { 
        ...devices['Desktop Chrome'],
        launchOptions: {
          args: [
            '--host-resolver-rules=MAP *:127.0.0.1, EXCLUDE localhost',
            '--no-sandbox',
            '--disable-setuid-sandbox',
          ]
        }
      } 
    }
  ],
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/test-results.json' }],
    ['list'],
  ],
});
