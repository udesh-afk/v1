/**
 * @format
 */

import { AppRegistry } from 'react-native';
import { name as appName } from './app.json';

console.log('[index.js] Registering app with name:', appName);

// Original app:
import App from './App';
AppRegistry.registerComponent(appName, () => App);

// Test app (disabled):
// import TestApp from './App.test';
// AppRegistry.registerComponent(appName, () => TestApp);
