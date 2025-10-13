/**
 * Screenshot Manager for Detox E2E Tests
 * 
 * Provides utilities for capturing and managing screenshots during E2E testing
 * Similar to Playwright's screenshot capabilities but for React Native
 */

const fs = require('fs');
const path = require('path');

class ScreenshotManager {
  constructor(appType = 'student') {
    this.appType = appType;
    this.counter = 0;
    this.screenshots = [];
    this.baseDir = path.join(__dirname, '../screenshots', appType);
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(this.baseDir)) {
      fs.mkdirSync(this.baseDir, { recursive: true });
    }
    
    console.log(`📸 Screenshot Manager initialized for ${appType} app`);
    console.log(`   Directory: ${this.baseDir}`);
  }

  /**
   * Capture a screenshot with automatic numbering
   */
  async capture(device, name, description = '') {
    try {
      this.counter++;
      const filename = `${String(this.counter).padStart(2, '0')}-${name}`;
      const filepath = path.join(this.baseDir, `${filename}.png`);
      
      // Take screenshot using Detox
      await device.takeScreenshot(filename);
      
      this.screenshots.push({
        number: this.counter,
        name,
        filename: `${filename}.png`,
        filepath,
        description,
        timestamp: new Date().toISOString()
      });

      console.log(`   ✅ Screenshot #${this.counter}: ${name}`);
      return filepath;
    } catch (error) {
      console.error(`   ❌ Failed to capture screenshot: ${name}`, error);
      throw error;
    }
  }

  /**
   * Capture a flow of multiple steps
   */
  async captureFlow(device, steps) {
    const results = [];
    
    console.log(`\n📸 Capturing flow with ${steps.length} steps...`);
    
    for (const step of steps) {
      try {
        if (step.action) {
          await step.action();
        }
        await this.capture(device, step.name, step.description);
        results.push({ ...step, captured: true, success: true });
      } catch (error) {
        console.error(`   ❌ Step failed: ${step.name}`, error);
        results.push({ ...step, captured: false, success: false, error: error.message });
      }
    }
    
    return results;
  }

  /**
   * Get all captured screenshots
   */
  getScreenshots() {
    return this.screenshots;
  }

  /**
   * Generate JSON report
   */
  generateReport() {
    const reportPath = path.join(this.baseDir, 'test-report.json');
    const report = {
      appType: this.appType,
      totalScreenshots: this.screenshots.length,
      screenshots: this.screenshots,
      generatedAt: new Date().toISOString(),
      testDuration: 'N/A' // Can be calculated from timestamps
    };
    
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n📊 JSON Report generated: ${reportPath}`);
    return reportPath;
  }

  /**
   * Reset counter and screenshots
   */
  reset() {
    this.counter = 0;
    this.screenshots = [];
    console.log(`🔄 Screenshot manager reset for ${this.appType} app`);
  }

  /**
   * Clean screenshot directory
   */
  clean() {
    if (fs.existsSync(this.baseDir)) {
      const files = fs.readdirSync(this.baseDir);
      files.forEach(file => {
        if (file.endsWith('.png') || file.endsWith('.json')) {
          fs.unlinkSync(path.join(this.baseDir, file));
        }
      });
      console.log(`🧹 Cleaned ${files.length} files from ${this.baseDir}`);
    }
  }
}

/**
 * Wait for element with timeout
 */
async function waitForElement(element, timeout = 5000) {
  try {
    await waitFor(element).toBeVisible().withTimeout(timeout);
    return true;
  } catch (error) {
    console.warn(`⚠️  Element not found within ${timeout}ms`);
    return false;
  }
}

/**
 * Safe tap with retry
 */
async function safeTap(element, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      await element.tap();
      return true;
    } catch (error) {
      if (i === retries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  return false;
}

module.exports = {
  ScreenshotManager,
  waitForElement,
  safeTap
};

