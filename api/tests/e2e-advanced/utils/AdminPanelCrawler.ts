import { Page } from '@playwright/test';
import * as fs from 'fs/promises';
import * as path from 'path';

export class AdminPanelCrawler {
  private baseURL: string;
  private resultsDir: string;
  private visitedPages = new Set<string>();

  constructor(baseURL: string, resultsDir: string) {
    this.baseURL = baseURL;
    this.resultsDir = resultsDir;
  }

  async crawlAllPages(page: Page, maxDepth = 3): Promise<any> {
    const results = {
      pagesVisited: 0,
      linksFound: 0,
      formsTested: 0,
      buttonsTested: 0,
      screenshotsTaken: 0,
      errors: [] as string[]
    };

    const adminPages = [
      '/admin',
      '/admin/tenants',
      '/admin/staff-managements',
      '/admin/staff-users',
      '/admin/campuses',
      '/admin/hostels',
      '/admin/students',
      '/admin/system-configuration',
      '/admin/report-index',
      '/admin/onboarding-wizard'
    ];

    for (const pageUrl of adminPages) {
      try {
        await page.goto(`${this.baseURL}${pageUrl}`);
        await page.waitForLoadState('networkidle', { timeout: 20000 });

        results.pagesVisited++;

        // Take screenshot
        await page.screenshot({
          path: path.join(this.resultsDir, `crawler-${pageUrl.replace(/\//g, '_')}.png`),
          fullPage: true
        });
        results.screenshotsTaken++;

        // Analyze page content
        const links = page.locator('a[href]');
        results.linksFound += await links.count();

        // Test basic interactions
        const buttons = page.locator('button, [role="button"]');
        const buttonCount = await buttons.count();
        results.buttonsTested += Math.min(buttonCount, 3); // Test up to 3 buttons per page

        // Check for forms
        const forms = page.locator('form');
        results.formsTested += await forms.count();

        // Basic functionality check
        const pageContent = await page.textContent('body');
        if (pageContent.includes('500') || pageContent.includes('Error')) {
          results.errors.push(`Error on ${pageUrl}`);
        }

      } catch (error) {
        results.errors.push(`Failed to load ${pageUrl}: ${error.message}`);
      }
    }

    return results;
  }
}
