/**
 * Simple Guard App Entry Point
 * Direct access to simple Guard functionality
 */

import { registerRootComponent } from 'expo';
import SimpleGuardApp from './SimpleGuardApp';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(SimpleGuardApp);

