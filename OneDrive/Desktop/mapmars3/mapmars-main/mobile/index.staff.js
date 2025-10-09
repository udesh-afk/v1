/**
 * Staff App Entry Point
 * Registers the Staff App variant as the root component
 */

import { registerRootComponent } from 'expo';
import AppStaff from './AppStaff';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(AppStaff);

