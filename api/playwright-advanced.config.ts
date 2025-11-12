import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e-advanced',
  timeout: 60_000, // Extended for comprehensive testing
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 2,

  use: {
    baseURL: process.env.PRODUCTION_URL ?? 'https://admin.mapservices.in',
    screenshot: 'on', // Always take screenshots
    video: 'on', // Record all sessions
    trace: 'on', // Full tracing
    headless: true,

    // Advanced settings
    viewport: { width: 1920, height: 1080 },
    ignoreHTTPSErrors: true,
    bypassCSP: true,

    // Performance monitoring
    launchOptions: {
      args: [
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor',
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu'
      ]
    }
  },

  projects: [
    {
      name: 'chromium-full',
      use: {
        ...devices['Desktop Chrome'],
        contextOptions: {
          permissions: ['geolocation'],
          viewport: { width: 1920, height: 1080 }
        }
      }
    },
    {
      name: 'chromium-mobile',
      use: {
        ...devices['iPhone 13'],
        contextOptions: {
          permissions: ['geolocation']
        }
      }
    }
  ],

  reporter: [
    ['html', { outputFolder: 'playwright-advanced-report', open: 'never' }],
    ['json', { outputFile: 'test-results/advanced-test-results.json' }],
    ['junit', { outputFile: 'test-results/advanced-junit.xml' }],
    ['list'],
    ['./tests/e2e-advanced/reporters/CustomReporter.ts']
  ],

  // Global setup
  globalSetup: './tests/e2e-advanced/setup/global-setup.ts',
  globalTeardown: './tests/e2e-advanced/setup/global-teardown.ts',

  // Test discovery
  testMatch: '**/*.spec.ts',
  testIgnore: '**/*.skip.ts',

  // Metadata
  metadata: {
    environment: process.env.NODE_ENV || 'production',
    testSuite: 'admin-panel-advanced',
    timestamp: new Date().toISOString()
  }
});
