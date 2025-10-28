import { chromium } from 'playwright';
import fs from 'fs';

(async () => {
  console.log('🧪 Testing All Admin Panel Pages for Errors\n');
  console.log('='.repeat(80) + '\n');
  
  const browser = await chromium.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();

  const results = {
    success: [],
    errors: [],
    warnings: []
  };

  // Capture console errors
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  try {
    // Login
    console.log('📝 Step 1: Logging in...');
    await page.goto('https://admin.mapservices.in/admin/login', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    await page.waitForSelector('input[type="email"]', { timeout: 10000 });
    await page.fill('input[type="email"]', 'admin@mapservices.in');
    await page.fill('input[type="password"]', 'Admin@123');
    await page.click('button[type="submit"]');
    await page.waitForLoadState('networkidle', { timeout: 30000 });
    await page.waitForTimeout(2000);
    
    console.log('✅ Logged in successfully\n');
    console.log('='.repeat(80) + '\n');

    // Get all navigation links
    console.log('📋 Step 2: Discovering all admin panel pages...\n');
    
    const links = await page.evaluate(() => {
      const navLinks = [];
      document.querySelectorAll('.fi-sidebar a[href], nav a[href], aside a[href]').forEach(link => {
        const text = link.textContent.trim();
        const href = link.getAttribute('href');
        if (text && href && href.includes('/admin') && !href.includes('logout')) {
          navLinks.push({ text, href });
        }
      });
      // Remove duplicates
      const seen = new Set();
      return navLinks.filter(link => {
        if (seen.has(link.href)) return false;
        seen.add(link.href);
        return true;
      });
    });
    
    console.log(`Found ${links.length} unique pages to test:\n`);
    links.forEach((link, i) => {
      console.log(`   ${i + 1}. ${link.text} → ${link.href}`);
    });
    console.log('\n' + '='.repeat(80) + '\n');

    // Test each page
    console.log('🔍 Step 3: Testing each page...\n');
    
    for (let i = 0; i < links.length; i++) {
      const link = links[i];
      const pageNum = i + 1;
      
      try {
        console.log(`[${pageNum}/${links.length}] Testing: ${link.text}`);
        console.log(`   URL: ${link.href}`);
        
        // Clear console errors for this page
        consoleErrors.length = 0;
        
        const response = await page.goto(link.href, {
          waitUntil: 'networkidle',
          timeout: 20000
        });
        
        await page.waitForTimeout(2000);
        
        const status = response.status();
        const pageContent = await page.content();
        const title = await page.title();
        
        // Check for various error conditions
        if (status === 500) {
          // Take screenshot of error
          const screenshotPath = `screenshots/error-500-${pageNum}-${link.text.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.png`;
          await page.screenshot({ path: screenshotPath, fullPage: true });
          
          // Try to extract error message
          const errorMessage = await page.evaluate(() => {
            const errorDiv = document.querySelector('.exception-message, .error-message, pre');
            return errorDiv ? errorDiv.textContent.trim() : 'Unknown error';
          });
          
          results.errors.push({
            page: link.text,
            url: link.href,
            type: '500 Internal Server Error',
            message: errorMessage.substring(0, 200),
            screenshot: screenshotPath,
            consoleErrors: [...consoleErrors]
          });
          
          console.log(`   ❌ 500 ERROR - Screenshot saved: ${screenshotPath}`);
          console.log(`   Error: ${errorMessage.substring(0, 100)}...`);
        } else if (status === 403) {
          results.errors.push({
            page: link.text,
            url: link.href,
            type: '403 Forbidden',
            message: 'Access denied'
          });
          console.log(`   ❌ 403 Forbidden`);
        } else if (status === 404) {
          results.errors.push({
            page: link.text,
            url: link.href,
            type: '404 Not Found',
            message: 'Page not found'
          });
          console.log(`   ❌ 404 Not Found`);
        } else if (pageContent.includes('Exception') || pageContent.includes('Error:') || pageContent.includes('Fatal error')) {
          const screenshotPath = `screenshots/error-exception-${pageNum}-${link.text.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.png`;
          await page.screenshot({ path: screenshotPath, fullPage: true });
          
          results.errors.push({
            page: link.text,
            url: link.href,
            type: 'Exception in Content',
            message: 'Page contains error message',
            screenshot: screenshotPath
          });
          console.log(`   ❌ Exception found in page content - Screenshot saved`);
        } else if (consoleErrors.length > 0) {
          results.warnings.push({
            page: link.text,
            url: link.href,
            type: 'Console Errors',
            errors: [...consoleErrors]
          });
          console.log(`   ⚠️  ${consoleErrors.length} console error(s)`);
        } else if (status === 200) {
          results.success.push({
            page: link.text,
            url: link.href,
            title: title
          });
          console.log(`   ✅ OK (${status})`);
        } else {
          results.warnings.push({
            page: link.text,
            url: link.href,
            type: `Unexpected Status: ${status}`,
            message: `HTTP ${status}`
          });
          console.log(`   ⚠️  Unexpected status: ${status}`);
        }
        
      } catch (error) {
        const screenshotPath = `screenshots/error-crash-${pageNum}-${link.text.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.png`;
        try {
          await page.screenshot({ path: screenshotPath, fullPage: true });
        } catch (e) {
          // Screenshot failed
        }
        
        results.errors.push({
          page: link.text,
          url: link.href,
          type: 'Test Error',
          message: error.message,
          screenshot: screenshotPath
        });
        console.log(`   ❌ Test Error: ${error.message}`);
      }
      
      console.log('');
    }
    
    // Summary
    console.log('='.repeat(80) + '\n');
    console.log('📊 TEST SUMMARY\n');
    console.log(`✅ Success: ${results.success.length}`);
    console.log(`❌ Errors: ${results.errors.length}`);
    console.log(`⚠️  Warnings: ${results.warnings.length}`);
    console.log('='.repeat(80) + '\n');
    
    // Detailed error report
    if (results.errors.length > 0) {
      console.log('❌ ERRORS FOUND:\n');
      results.errors.forEach((err, i) => {
        console.log(`${i + 1}. ${err.page}`);
        console.log(`   URL: ${err.url}`);
        console.log(`   Type: ${err.type}`);
        console.log(`   Message: ${err.message}`);
        if (err.screenshot) {
          console.log(`   Screenshot: ${err.screenshot}`);
        }
        if (err.consoleErrors && err.consoleErrors.length > 0) {
          console.log(`   Console Errors: ${err.consoleErrors.length}`);
          err.consoleErrors.slice(0, 3).forEach(ce => {
            console.log(`      - ${ce.substring(0, 100)}`);
          });
        }
        console.log('');
      });
    }
    
    if (results.warnings.length > 0) {
      console.log('⚠️  WARNINGS:\n');
      results.warnings.forEach((warn, i) => {
        console.log(`${i + 1}. ${warn.page}`);
        console.log(`   URL: ${warn.url}`);
        console.log(`   Type: ${warn.type}`);
        if (warn.errors) {
          console.log(`   Console Errors: ${warn.errors.length}`);
        }
        console.log('');
      });
    }
    
    if (results.success.length > 0) {
      console.log('✅ SUCCESSFUL PAGES:\n');
      results.success.forEach((succ, i) => {
        console.log(`${i + 1}. ${succ.page} (${succ.url})`);
      });
      console.log('');
    }
    
    // Save detailed report to JSON
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        total: links.length,
        success: results.success.length,
        errors: results.errors.length,
        warnings: results.warnings.length
      },
      results: results
    };
    
    fs.writeFileSync('admin-panel-test-report.json', JSON.stringify(report, null, 2));
    console.log('📄 Detailed report saved to: admin-panel-test-report.json\n');
    
  } catch (error) {
    console.error('\n❌ Fatal Test Error:', error.message);
    await page.screenshot({ path: 'screenshots/fatal-test-error.png', fullPage: true });
  }

  await browser.close();
  
  // Exit with error code if any errors found
  process.exit(results.errors.length > 0 ? 1 : 0);
})();

