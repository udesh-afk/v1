/**
 * Guard App Entry Point
 * Direct access to Guard functionality without authentication
 */

import { registerRootComponent } from 'expo';
import GuardApp from './GuardApp';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(GuardApp);

