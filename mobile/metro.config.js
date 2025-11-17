const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  server: {
    enhanceMiddleware: (middleware) => {
      return middleware;
    },
  },
  // Ensure Metro listens on all interfaces for Android emulator access
  watchFolders: [],
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
