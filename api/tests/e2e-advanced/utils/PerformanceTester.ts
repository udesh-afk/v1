import { Page } from '@playwright/test';

export class PerformanceTester {
  async measurePageLoad(page: Page): Promise<any> {
    const metrics = {
      loadTime: 0,
      domContentLoaded: 0,
      firstPaint: 0,
      firstContentfulPaint: 0,
      largestContentfulPaint: 0,
      cumulativeLayoutShift: 0,
      totalRequests: 0,
      totalTransferred: 0,
      score: 0
    };

    try {
      // Start timing
      const startTime = Date.now();

      // Wait for page to be fully loaded
      await page.waitForLoadState('networkidle', { timeout: 30000 });
      metrics.loadTime = Date.now() - startTime;

      // Get performance timing
      const timing = await page.evaluate(() => {
        const perf = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        const paint = performance.getEntriesByType('paint');

        return {
          domContentLoaded: perf.domContentLoadedEventEnd - perf.domContentLoadedEventStart,
          firstPaint: paint.find(p => p.name === 'first-paint')?.startTime || 0,
          firstContentfulPaint: paint.find(p => p.name === 'first-contentful-paint')?.startTime || 0,
        };
      });

      metrics.domContentLoaded = timing.domContentLoaded;
      metrics.firstPaint = timing.firstPaint;
      metrics.firstContentfulPaint = timing.firstContentfulPaint;

      // Get resource metrics
      const resources = await page.evaluate(() => {
        const entries = performance.getEntriesByType('resource');
        return {
          totalRequests: entries.length,
          totalTransferred: entries.reduce((sum, entry) => {
            return sum + (entry as any).transferSize || 0;
          }, 0)
        };
      });

      metrics.totalRequests = resources.totalRequests;
      metrics.totalTransferred = resources.totalTransferred;

      // Get Largest Contentful Paint
      const lcp = await page.evaluate(() => {
        const entries = performance.getEntriesByType('largest-contentful-paint');
        return entries.length > 0 ? (entries[entries.length - 1] as any).startTime : 0;
      });
      metrics.largestContentfulPaint = lcp;

      // Calculate performance score (0-100)
      let score = 100;

      // Penalize slow load times
      if (metrics.loadTime > 3000) score -= 20;
      else if (metrics.loadTime > 2000) score -= 10;

      // Penalize too many requests
      if (metrics.totalRequests > 50) score -= 10;

      // Penalize large transfer size (> 2MB)
      if (metrics.totalTransferred > 2 * 1024 * 1024) score -= 10;

      metrics.score = Math.max(0, score);

    } catch (error) {
      console.error('Performance measurement error:', error);
      metrics.score = 0;
    }

    return metrics;
  }

  async getResourceMetrics(page: Page): Promise<any> {
    return await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];

      return resources.map(resource => ({
        url: resource.name,
        duration: resource.responseEnd - resource.requestStart,
        size: (resource as any).transferSize || 0,
        type: resource.initiatorType
      })).sort((a, b) => b.duration - a.duration); // Sort by duration descending
    });
  }

  async getJavaScriptErrors(page: Page): Promise<any[]> {
    const errors: any[] = [];

    page.on('pageerror', error => {
      errors.push({
        type: 'javascript',
        message: error.message,
        stack: error.stack
      });
    });

    page.on('requestfailed', request => {
      errors.push({
        type: 'network',
        url: request.url(),
        failure: request.failure()?.errorText
      });
    });

    // Wait a bit to collect errors
    await page.waitForTimeout(1000);

    return errors;
  }

  async testPagePerformance(page: Page, pageName: string): Promise<any> {
    const metrics = await this.measurePageLoad(page);
    const resources = await this.getResourceMetrics(page);
    const errors = await this.getJavaScriptErrors(page);

    return {
      pageName,
      metrics,
      resources: resources.slice(0, 10), // Top 10 slowest resources
      errors,
      timestamp: new Date().toISOString()
    };
  }
}
