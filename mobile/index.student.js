/**
 * Student App Entry Point
 * Registers the Student App variant as the root component
 */

import { registerRootComponent } from 'expo';
import AppStudent from './AppStudent';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(AppStudent);

