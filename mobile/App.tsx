/**
 * Main App Entry Point
 * Delegates to the appropriate app variant based on configuration
 */

import Constants from 'expo-constants';
import StudentApp from './src/apps/StudentApp';
import StaffApp from './src/apps/StaffApp';

// Determine which app variant to load based on configuration
const variant = Constants.expoConfig?.extra?.appVariant || 'student';

// Export the appropriate app
const App = variant === 'staff' ? StaffApp : StudentApp;

export default App;
