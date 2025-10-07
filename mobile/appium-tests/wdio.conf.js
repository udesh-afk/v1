const { join } = require('path');

exports.config = {
  // Appium server configuration
  hostname: 'localhost',
  port: 4723,
  path: '/',
  
  // Test specs
  specs: [
    './test/**/*.js'
  ],
  
  // Capabilities
  capabilities: [
    {
      platformName: 'Android',
      'appium:deviceName': 'Android Emulator',
      'appium:platformVersion': '11.0',
      'appium:automationName': 'UiAutomator2',
      'appium:app': join(process.cwd(), '../android/app/build/outputs/apk/debug/app-debug.apk'),
      'appium:noReset': false,
      'appium:fullReset': true,
      'appium:newCommandTimeout': 300,
      'appium:autoGrantPermissions': true,
      'appium:autoAcceptAlerts': true,
      'appium:unicodeKeyboard': true,
      'appium:resetKeyboard': true
    }
  ],
  
  // Test runner services
  services: [
    ['appium', {
      args: {
        address: 'localhost',
        port: 4723,
        relaxedSecurity: true
      }
    }]
  ],
  
  // Test framework
  framework: 'mocha',
  mochaOpts: {
    ui: 'bdd',
    timeout: 30000,
    retries: 2
  },
  
  // Hooks
  beforeSession: function (config, capabilities, specs) {
    console.log('🚀 Starting MAP-HMS Student App Test Session');
  },
  
  before: function (capabilities, specs) {
    console.log('📱 Initializing test for:', capabilities.platformName);
  },
  
  after: function (result, capabilities, specs) {
    console.log('✅ Test completed with result:', result);
  },
  
  afterSession: function (config, capabilities, specs) {
    console.log('🏁 Test session completed');
  },
  
  // Logging
  logLevel: 'info',
  coloredLogs: true,
  screenshotPath: './screenshots/',
  waitforTimeout: 10000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3
};
