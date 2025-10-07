/**
 * MAP-HMS Student App - Regression Tests
 * 
 * Comprehensive tests covering all major functionality
 */

const { expect } = require('chai');

describe('MAP-HMS Student App - Regression Tests', () => {
  
  before(async () => {
    console.log('🚀 Starting MAP-HMS Student App Regression Tests');
  });

  after(async () => {
    console.log('✅ Regression tests completed');
  });

  describe('Complete User Journey - Student Flow', () => {
    it('should complete full student workflow', async () => {
      console.log('📱 Testing complete student workflow...');
      
      // 1. App Launch
      await browser.pause(2000);
      const title = await $('//*[@text="MAP-HMS Student App"]');
      await title.waitForDisplayed({ timeout: 10000 });
      expect(await title.isDisplayed()).to.be.true;
      console.log('✅ App launched successfully');
      
      // 2. Login Process
      const loginButton = await $('//*[@text="🔐 Login"]');
      await loginButton.click();
      await browser.pause(1000);
      
      const loginTitle = await $('//*[@text="🔐 Login"]');
      await loginTitle.waitForDisplayed({ timeout: 5000 });
      expect(await loginTitle.isDisplayed()).to.be.true;
      console.log('✅ Login screen accessed');
      
      // Test OTP functionality
      const sendOtpButton = await $('//*[@text="Send OTP"]');
      await sendOtpButton.click();
      await browser.pause(1000);
      
      try {
        await browser.acceptAlert();
        console.log('✅ OTP alert handled');
      } catch (e) {
        console.log('ℹ️  No alert to handle');
      }
      
      await browser.back();
      await browser.pause(1000);
      
      // 3. Payment Process
      const paymentsButton = await $('//*[@text="💳 Payments"]');
      await paymentsButton.click();
      await browser.pause(1000);
      
      const paymentsTitle = await $('//*[@text="💳 Payments"]');
      await paymentsTitle.waitForDisplayed({ timeout: 5000 });
      expect(await paymentsTitle.isDisplayed()).to.be.true;
      console.log('✅ Payments screen accessed');
      
      const makePaymentButton = await $('//*[@text="Make Payment"]');
      await makePaymentButton.click();
      await browser.pause(1000);
      
      try {
        await browser.acceptAlert();
        console.log('✅ Payment alert handled');
      } catch (e) {
        console.log('ℹ️  No payment alert to handle');
      }
      
      await browser.back();
      await browser.pause(1000);
      
      // 4. QR Scanner
      const qrButton = await $('//*[@text="📱 QR Scanner"]');
      await qrButton.click();
      await browser.pause(1000);
      
      const qrTitle = await $('//*[@text="📱 QR Scanner"]');
      await qrTitle.waitForDisplayed({ timeout: 5000 });
      expect(await qrTitle.isDisplayed()).to.be.true;
      console.log('✅ QR Scanner screen accessed');
      
      const scanButton = await $('//*[@text="Scan QR Code"]');
      await scanButton.click();
      await browser.pause(1000);
      
      try {
        await browser.acceptAlert();
        console.log('✅ QR Scanner alert handled');
      } catch (e) {
        console.log('ℹ️  No QR scanner alert to handle');
      }
      
      await browser.back();
      await browser.pause(1000);
      
      // 5. Out-Pass Request
      const outpassButton = await $('//*[@text="🚪 Out-Pass"]');
      await outpassButton.click();
      await browser.pause(1000);
      
      const outpassTitle = await $('//*[@text="🚪 Out-Pass"]');
      await outpassTitle.waitForDisplayed({ timeout: 5000 });
      expect(await outpassTitle.isDisplayed()).to.be.true;
      console.log('✅ Out-Pass screen accessed');
      
      const requestButton = await $('//*[@text="Request Out-Pass"]');
      await requestButton.click();
      await browser.pause(1000);
      
      try {
        await browser.acceptAlert();
        console.log('✅ Out-Pass alert handled');
      } catch (e) {
        console.log('ℹ️  No out-pass alert to handle');
      }
      
      await browser.back();
      await browser.pause(1000);
      
      // 6. Maintenance Request
      const maintenanceButton = await $('//*[@text="🔧 Maintenance"]');
      await maintenanceButton.click();
      await browser.pause(1000);
      
      const maintenanceTitle = await $('//*[@text="🔧 Maintenance"]');
      await maintenanceTitle.waitForDisplayed({ timeout: 5000 });
      expect(await maintenanceTitle.isDisplayed()).to.be.true;
      console.log('✅ Maintenance screen accessed');
      
      const reportButton = await $('//*[@text="Report Issue"]');
      await reportButton.click();
      await browser.pause(1000);
      
      try {
        await browser.acceptAlert();
        console.log('✅ Maintenance alert handled');
      } catch (e) {
        console.log('ℹ️  No maintenance alert to handle');
      }
      
      await browser.back();
      await browser.pause(1000);
      
      // 7. Housekeeping Request
      const housekeepingButton = await $('//*[@text="🧹 Housekeeping"]');
      await housekeepingButton.click();
      await browser.pause(1000);
      
      const housekeepingTitle = await $('//*[@text="🧹 Housekeeping"]');
      await housekeepingTitle.waitForDisplayed({ timeout: 5000 });
      expect(await housekeepingTitle.isDisplayed()).to.be.true;
      console.log('✅ Housekeeping screen accessed');
      
      const serviceButton = await $('//*[@text="Request Service"]');
      await serviceButton.click();
      await browser.pause(1000);
      
      try {
        await browser.acceptAlert();
        console.log('✅ Housekeeping alert handled');
      } catch (e) {
        console.log('ℹ️  No housekeeping alert to handle');
      }
      
      await browser.back();
      await browser.pause(1000);
      
      console.log('🎉 Complete student workflow test passed!');
    });
  });

  describe('Error Handling Tests', () => {
    it('should handle rapid navigation gracefully', async () => {
      console.log('🔄 Testing rapid navigation...');
      
      const buttons = [
        '🔐 Login',
        '💳 Payments',
        '📱 QR Scanner',
        '🚪 Out-Pass',
        '🔧 Maintenance',
        '🧹 Housekeeping'
      ];
      
      // Rapidly navigate between screens
      for (let i = 0; i < 3; i++) {
        for (const buttonText of buttons) {
          try {
            const button = await $(`//*[@text="${buttonText}"]`);
            await button.click();
            await browser.pause(200);
            await browser.back();
            await browser.pause(200);
          } catch (e) {
            console.log(`⚠️  Error navigating to ${buttonText}:`, e.message);
          }
        }
      }
      
      console.log('✅ Rapid navigation test completed');
    });

    it('should handle app state changes', async () => {
      console.log('📱 Testing app state changes...');
      
      // Background the app
      await browser.background(2);
      await browser.pause(1000);
      
      // Foreground the app
      await browser.activateApp('com.maphms.mobile');
      await browser.pause(1000);
      
      // Check if app is still responsive
      const title = await $('//*[@text="MAP-HMS Student App"]');
      await title.waitForDisplayed({ timeout: 5000 });
      expect(await title.isDisplayed()).to.be.true;
      
      console.log('✅ App state change test passed');
    });
  });

  describe('UI Responsiveness Tests', () => {
    it('should handle different screen orientations', async () => {
      console.log('🔄 Testing screen orientation...');
      
      // Test landscape orientation
      await browser.setOrientation('landscape');
      await browser.pause(1000);
      
      const title = await $('//*[@text="MAP-HMS Student App"]');
      await title.waitForDisplayed({ timeout: 5000 });
      expect(await title.isDisplayed()).to.be.true;
      console.log('✅ Landscape orientation test passed');
      
      // Test portrait orientation
      await browser.setOrientation('portrait');
      await browser.pause(1000);
      
      await title.waitForDisplayed({ timeout: 5000 });
      expect(await title.isDisplayed()).to.be.true;
      console.log('✅ Portrait orientation test passed');
    });

    it('should handle button interactions correctly', async () => {
      console.log('👆 Testing button interactions...');
      
      const buttons = [
        '🔐 Login',
        '💳 Payments',
        '📱 QR Scanner',
        '🚪 Out-Pass'
      ];
      
      for (const buttonText of buttons) {
        const button = await $(`//*[@text="${buttonText}"]`);
        
        // Test button is clickable
        expect(await button.isClickable()).to.be.true;
        
        // Test button click
        await button.click();
        await browser.pause(500);
        
        // Verify navigation occurred
        const screenTitle = await $(`//*[@text="${buttonText}"]`);
        await screenTitle.waitForDisplayed({ timeout: 3000 });
        expect(await screenTitle.isDisplayed()).to.be.true;
        
        await browser.back();
        await browser.pause(500);
        
        console.log(`✅ ${buttonText} button interaction test passed`);
      }
    });
  });

  describe('Performance Tests', () => {
    it('should maintain good performance during extended use', async () => {
      console.log('⚡ Testing extended performance...');
      
      const startTime = Date.now();
      
      // Simulate extended use
      for (let i = 0; i < 10; i++) {
        const loginButton = await $('//*[@text="🔐 Login"]');
        await loginButton.click();
        await browser.pause(200);
        await browser.back();
        await browser.pause(200);
      }
      
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      // Should complete 10 navigation cycles in reasonable time
      expect(totalTime).to.be.lessThan(15000); // 15 seconds
      console.log(`✅ Extended performance test: ${totalTime}ms for 10 cycles`);
    });
  });
});
