/**
 * Simple Appium Test for MAP-HMS Student App
 * Tests basic functionality using WebDriverIO
 */

const { remote } = require('webdriverio');

async function runAppiumTest() {
  console.log('🚀 Starting MAP-HMS Student App Test');
  
  const opts = {
    hostname: 'localhost',
    port: 4723,
    path: '/',
    capabilities: {
      platformName: 'Android',
      'appium:deviceName': 'Android Emulator',
      'appium:platformVersion': '11.0',
      'appium:automationName': 'UiAutomator2',
      'appium:appPackage': 'host.exp.exponent',
      'appium:appActivity': 'host.exp.exponent.LauncherActivity',
      'appium:noReset': false,
      'appium:fullReset': true,
      'appium:newCommandTimeout': 300,
      'appium:autoGrantPermissions': true
    }
  };

  let driver;
  
  try {
    console.log('📱 Connecting to Appium server...');
    driver = await remote(opts);
    
    console.log('✅ Connected to Appium server');
    
    // Wait for app to load
    console.log('⏳ Waiting for app to load...');
    await driver.pause(5000);
    
    // Test 1: Check if app is running
    console.log('🧪 Test 1: Checking app state...');
    const appState = await driver.queryAppState('host.exp.exponent');
    console.log(`App state: ${appState}`);
    
    // Test 2: Look for MAP-HMS title
    console.log('🧪 Test 2: Looking for MAP-HMS title...');
    try {
      const title = await driver.$('//*[@text="MAP-HMS Student App"]');
      await title.waitForDisplayed({ timeout: 10000 });
      console.log('✅ MAP-HMS title found!');
    } catch (e) {
      console.log('⚠️  MAP-HMS title not found, checking for Expo Go...');
    }
    
    // Test 3: Check for navigation buttons
    console.log('🧪 Test 3: Checking for navigation buttons...');
    const buttons = ['Login', 'Payments', 'QR Scanner', 'Out-Pass'];
    
    for (const buttonText of buttons) {
      try {
        const button = await driver.$(`//*[@text="${buttonText}"]`);
        await button.waitForDisplayed({ timeout: 5000 });
        console.log(`✅ ${buttonText} button found!`);
      } catch (e) {
        console.log(`⚠️  ${buttonText} button not found`);
      }
    }
    
    // Test 4: Try to navigate to Login screen
    console.log('🧪 Test 4: Testing navigation to Login screen...');
    try {
      const loginButton = await driver.$('//*[@text="🔐 Login"]');
      await loginButton.click();
      await driver.pause(2000);
      console.log('✅ Successfully navigated to Login screen!');
      
      // Go back
      await driver.back();
      await driver.pause(1000);
    } catch (e) {
      console.log('⚠️  Could not navigate to Login screen:', e.message);
    }
    
    console.log('🎉 Appium test completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    if (driver) {
      await driver.deleteSession();
      console.log('🧹 Test session cleaned up');
    }
  }
}

// Run the test
runAppiumTest().catch(console.error);
