import { Page } from '@playwright/test';
import * as fs from 'fs/promises';
import * as path from 'path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

export class VisualRegressionTester {
  private resultsDir: string;

  constructor(resultsDir: string) {
    this.resultsDir = resultsDir;
  }

  async captureScreenshot(page: Page, pageName: string): Promise<string> {
    const currentPath = path.join(this.resultsDir, 'visual-current', `${pageName}.png`);
    await fs.mkdir(path.dirname(currentPath), { recursive: true });

    await page.screenshot({
      path: currentPath,
      fullPage: true
    });

    return currentPath;
  }

  async compareWithBaseline(pageName: string): Promise<any> {
    const currentPath = path.join(this.resultsDir, 'visual-current', `${pageName}.png`);
    const baselinePath = path.join(this.resultsDir, 'visual-baseline', `${pageName}.png`);
    const diffPath = path.join(this.resultsDir, 'visual-diffs', `${pageName}.png`);

    const result = {
      pageName,
      hasBaseline: false,
      diffPercentage: 0,
      passed: true,
      currentPath,
      baselinePath,
      diffPath
    };

    // Check if baseline exists
    try {
      await fs.access(baselinePath);
    } catch {
      console.log(`📸 Creating baseline for ${pageName}`);
      await fs.mkdir(path.dirname(baselinePath), { recursive: true });
      await fs.copyFile(currentPath, baselinePath);
      result.hasBaseline = false;
      return result;
    }

    result.hasBaseline = true;

    try {
      // Load images
      const currentImg = PNG.sync.read(await fs.readFile(currentPath));
      const baselineImg = PNG.sync.read(await fs.readFile(baselinePath));

      // Create diff image
      const { width, height } = currentImg;
      const diffImg = new PNG({ width, height });

      // Compare images
      const numDiffPixels = pixelmatch(
        currentImg.data,
        baselineImg.data,
        diffImg.data,
        width,
        height,
        { threshold: 0.1 }
      );

      // Calculate difference percentage
      const totalPixels = width * height;
      result.diffPercentage = (numDiffPixels / totalPixels) * 100;

      // Save diff image if there are differences
      if (numDiffPixels > 0) {
        await fs.mkdir(path.dirname(diffPath), { recursive: true });
        await fs.writeFile(diffPath, PNG.sync.write(diffImg));
      }

      // Determine if test passes (less than 2% difference)
      result.passed = result.diffPercentage < 2.0;

      console.log(`🔍 Visual diff for ${pageName}: ${result.diffPercentage.toFixed(2)}%`);

    } catch (error) {
      console.error(`Error comparing ${pageName}:`, error);
      result.passed = false;
    }

    return result;
  }

  async testPage(page: Page, pageName: string): Promise<any> {
    // Capture current screenshot
    await this.captureScreenshot(page, pageName);

    // Compare with baseline
    return await this.compareWithBaseline(pageName);
  }
}
