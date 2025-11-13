import { Reporter, TestResult } from '@playwright/test/reporter';
import * as fs from 'fs/promises';

class CustomReporter implements Reporter {
  private results: any[] = [];

  onTestEnd(test: any, result: TestResult) {
    this.results.push({
      title: test.title,
      status: result.status,
      duration: result.duration,
      errors: result.errors?.map(e => e.message) || [],
      timestamp: new Date().toISOString()
    });
  }

  async onEnd() {
    // Generate custom summary
    const summary = {
      total: this.results.length,
      passed: this.results.filter(r => r.status === 'passed').length,
      failed: this.results.filter(r => r.status === 'failed').length,
      skipped: this.results.filter(r => r.status === 'skipped').length,
      duration: this.results.reduce((sum, r) => sum + r.duration, 0),
      results: this.results
    };

    try {
      await fs.writeFile(
        'test-results/custom-summary.json',
        JSON.stringify(summary, null, 2)
      );

      console.log(`\n📊 Custom Report Generated:`);
      console.log(`   Total: ${summary.total}`);
      console.log(`   Passed: ${summary.passed}`);
      console.log(`   Failed: ${summary.failed}`);
      console.log(`   Duration: ${summary.duration}ms`);
    } catch (error) {
      console.error('Error writing custom report:', error);
    }
  }
}

export default CustomReporter;
