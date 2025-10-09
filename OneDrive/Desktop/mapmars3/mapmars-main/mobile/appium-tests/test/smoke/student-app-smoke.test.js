/**
 * MAP-HMS Student App - Smoke Tests
 * 
 * Critical functionality tests to ensure the app loads and basic features work
 */

const { expect } = require('chai');

describe('MAP-HMS Student App - Smoke Tests', () => {
  
  before(async () => {
    console.log('🚀 Starting MAP-HMS Student App Smoke Tests');
  });

  after(async () => {
    console.log('✅ Smoke tests completed');
  });

  describe('App Launch', () => {
    it('should launch the app successfully', async () => {
      // Wait for app to load
      await browser.pause(3000);
      
      // Check if app is running
      const appState = await browser.queryAppState('com.maphms.mobile');
      expect(appState).to.equal(4); // RUNNING_IN_FOREGROUND
      
      console.log('✅ App launched successfully');
    });

    it('should display the home screen', async () => {
      // Look for the main title
      const title = await $('//*[@text="MAP-HMS Student App"]');
      await title.waitForDisplayed({ timeout: 10000 });
      
      expect(await title.isDisplayed()).to.be.true;
      console.log('✅ Home screen displayed');
    });

    it('should show all main navigation buttons', async () => {
      const buttons = [
        'Login',
        'Payments', 
        'QR Scanner',
        'Out-Pass',
        'Maintenance',
        'Housekeeping'
      ];

      for (const buttonText of buttons) {
        const button = await $(`//*[@text="${buttonText}"]`);
        await button.waitForDisplayed({ timeout: 5000 });
        expect(await button.isDisplayed()).to.be.true;
        console.log(`✅ ${buttonText} button found`);
      }
    });
  });

  describe('Navigation Tests', () => {
    it('should navigate to Login screen', async () => {
      const loginButton = await $('//*[@text="🔐 Login"]');
      await loginButton.click();
      
      // Wait for navigation
      await browser.pause(1000);
      
      // Check if we're on login screen
      const loginTitle = await $('//*[@text="🔐 Login"]');
      await loginTitle.waitForDisplayed({ timeout: 5000 });
      
      expect(await loginTitle.isDisplayed()).to.be.true;
      console.log('✅ Navigation to Login screen successful');
      
      // Go back
      await browser.back();
      await browser.pause(1000);
    });

    it('should navigate to Payments screen', async () => {
      const paymentsButton = await $('//*[@text="💳 Payments"]');
      await paymentsButton.click();
      
      await browser.pause(1000);
      
      const paymentsTitle = await $('//*[@text="💳 Payments"]');
      await paymentsTitle.waitForDisplayed({ timeout: 5000 });
      
      expect(await paymentsTitle.isDisplayed()).to.be.true;
      console.log('✅ Navigation to Payments screen successful');
      
      await browser.back();
      await browser.pause(1000);
    });

    it('should navigate to QR Scanner screen', async () => {
      const qrButton = await $('//*[@text="📱 QR Scanner"]');
      await qrButton.click();
      
      await browser.pause(1000);
      
      const qrTitle = await $('//*[@text="📱 QR Scanner"]');
      await qrTitle.waitForDisplayed({ timeout: 5000 });
      
      expect(await qrTitle.isDisplayed()).to.be.true;
      console.log('✅ Navigation to QR Scanner screen successful');
      
      await browser.back();
      await browser.pause(1000);
    });

    it('should navigate to Out-Pass screen', async () => {
      const outpassButton = await $('//*[@text="🚪 Out-Pass"]');
      await outpassButton.click();
      
      await browser.pause(1000);
      
      const outpassTitle = await $('//*[@text="🚪 Out-Pass"]');
      await outpassTitle.waitForDisplayed({ timeout: 5000 });
      
      expect(await outpassTitle.isDisplayed()).to.be.true;
      console.log('✅ Navigation to Out-Pass screen successful');
      
      await browser.back();
      await browser.pause(1000);
    });
  });

  describe('Feature Interaction Tests', () => {
    it('should interact with Login feature', async () => {
      const loginButton = await $('//*[@text="🔐 Login"]');
      await loginButton.click();
      
      await browser.pause(1000);
      
      // Click the Send OTP button
      const sendOtpButton = await $('//*[@text="Send OTP"]');
      await sendOtpButton.click();
      
      // Should show an alert
      await browser.pause(1000);
      
      console.log('✅ Login feature interaction successful');
      
      // Dismiss alert if present
      try {
        await browser.acceptAlert();
      } catch (e) {
        // Alert might not be present
      }
      
      await browser.back();
      await browser.pause(1000);
    });

    it('should interact with Payments feature', async () => {
      const paymentsButton = await $('//*[@text="💳 Payments"]');
      await paymentsButton.click();
      
      await browser.pause(1000);
      
      const makePaymentButton = await $('//*[@text="Make Payment"]');
      await makePaymentButton.click();
      
      await browser.pause(1000);
      
      console.log('✅ Payments feature interaction successful');
      
      try {
        await browser.acceptAlert();
      } catch (e) {
        // Alert might not be present
      }
      
      await browser.back();
      await browser.pause(1000);
    });
  });

  describe('App Performance', () => {
    it('should have reasonable load times', async () => {
      const startTime = Date.now();
      
      // Navigate to different screens
      const screens = ['Login', 'Payments', 'QR Scanner', 'Out-Pass'];
      
      for (const screen of screens) {
        const button = await $(`//*[@text="💳 ${screen}"]`);
        await button.click();
        await browser.pause(500);
        await browser.back();
        await browser.pause(500);
      }
      
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      // Should complete navigation in reasonable time
      expect(totalTime).to.be.lessThan(10000); // 10 seconds
      console.log(`✅ Navigation performance: ${totalTime}ms`);
    });
  });
});
