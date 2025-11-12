import { Page } from '@playwright/test';

export class AccessibilityTester {
  async auditPage(page: Page): Promise<any> {
    const results = {
      pageUrl: page.url(),
      issues: [] as any[],
      score: 0,
      criticalIssues: 0,
      seriousIssues: 0,
      moderateIssues: 0,
      minorIssues: 0
    };

    try {
      // Check for images without alt text
      const imagesWithoutAlt = page.locator('img:not([alt]), img[alt=""]');
      const imagesCount = await imagesWithoutAlt.count();
      if (imagesCount > 0) {
        results.issues.push({
          type: 'missing-alt-text',
          severity: 'moderate',
          count: imagesCount,
          description: `${imagesCount} images missing alt text`
        });
        results.moderateIssues += imagesCount;
      }

      // Check for form inputs without labels
      const inputsWithoutLabels = page.locator('input:not([aria-label]):not([aria-labelledby]):not([id]), select:not([aria-label]):not([aria-labelledby]):not([id]), textarea:not([aria-label]):not([aria-labelledby]):not([id])');
      const inputsCount = await inputsWithoutLabels.count();
      if (inputsCount > 0) {
        results.issues.push({
          type: 'missing-label',
          severity: 'serious',
          count: inputsCount,
          description: `${inputsCount} form inputs without proper labels`
        });
        results.seriousIssues += inputsCount;
      }

      // Check for buttons without accessible names
      const buttonsWithoutNames = page.locator('button:not([aria-label]):not([aria-labelledby]):not([title]):not(:has-text)');
      const buttonsCount = await buttonsWithoutNames.count();
      if (buttonsCount > 0) {
        results.issues.push({
          type: 'button-without-name',
          severity: 'critical',
          count: buttonsCount,
          description: `${buttonsCount} buttons without accessible names`
        });
        results.criticalIssues += buttonsCount;
      }

      // Check for heading hierarchy
      const headings = page.locator('h1, h2, h3, h4, h5, h6');
      const headingCount = await headings.count();
      const h1Count = await page.locator('h1').count();

      if (headingCount > 0 && h1Count === 0) {
        results.issues.push({
          type: 'missing-h1',
          severity: 'moderate',
          description: 'Page missing H1 heading'
        });
        results.moderateIssues++;
      }

      // Check for focus indicators
      const focusedElements = page.locator('[tabindex]:focus-visible');
      // Note: This is a basic check - full focus testing requires user interaction

      // Check for color contrast (basic check)
      const textElements = page.locator('p, span, div, h1, h2, h3, h4, h5, h6');
      // Note: Full contrast checking requires additional libraries like axe-core

      // Check for sufficient font size
      const smallText = page.locator('[style*="font-size"]:not([style*="font-size: 1"]):not([style*="font-size: 14px"]):not([style*="font-size: 16px"])');
      const smallTextCount = await smallText.count();
      if (smallTextCount > 0) {
        results.issues.push({
          type: 'small-font-size',
          severity: 'minor',
          count: smallTextCount,
          description: `${smallTextCount} elements may have small font size`
        });
        results.minorIssues += smallTextCount;
      }

      // Calculate accessibility score (basic)
      const totalIssues = results.criticalIssues + results.seriousIssues + results.moderateIssues + results.minorIssues;
      results.score = Math.max(0, 100 - (totalIssues * 5)); // Rough scoring

    } catch (error) {
      results.issues.push({
        type: 'audit-error',
        severity: 'critical',
        description: `Accessibility audit failed: ${error.message}`
      });
      results.criticalIssues++;
    }

    return results;
  }

  async getViolations(page: Page): Promise<any[]> {
    // This would integrate with axe-playwright for comprehensive accessibility testing
    // For now, return basic violations
    const violations = [];

    try {
      // Check for common accessibility issues
      const missingAlt = await page.locator('img:not([alt])').count();
      if (missingAlt > 0) {
        violations.push({
          id: 'image-alt',
          description: 'Images must have alt text',
          nodes: missingAlt
        });
      }

      const missingLabels = await page.locator('input:not([aria-label]):not([aria-labelledby])').count();
      if (missingLabels > 0) {
        violations.push({
          id: 'label',
          description: 'Form inputs must have labels',
          nodes: missingLabels
        });
      }

    } catch (error) {
      console.error('Error getting accessibility violations:', error);
    }

    return violations;
  }
}
