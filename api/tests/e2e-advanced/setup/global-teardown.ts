import * as fs from 'fs/promises';

export default async function globalTeardown() {
  // Generate final test summary
  const summary = {
    testSuite: 'admin-panel-advanced',
    completedAt: new Date().toISOString(),
    directories: {
      screenshots: 'test-results/comprehensive-audit',
      reports: 'playwright-advanced-report',
      visualTests: 'test-results/visual-baseline'
    }
  };

  try {
    await fs.writeFile('test-results/advanced-test-summary.json', JSON.stringify(summary, null, 2));
    console.log('✅ Advanced test teardown complete');
  } catch (error) {
    console.error('Error in teardown:', error);
  }
}
