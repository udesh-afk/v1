module.exports = {
  dependencies: {
    // Disable ALL problematic packages for basic build
    '@react-native-async-storage/async-storage': {
      platforms: {
        android: null, // disable Android platform auto linking
      },
    },
    '@react-native-community/netinfo': {
      platforms: {
        android: null, // disable Android platform auto linking
      },
    },
    'react-native-keychain': {
      platforms: {
        android: null, // disable Android platform auto linking
      },
    },
    'react-native-safe-area-context': {
      platforms: {
        android: null, // disable Android platform auto linking
      },
    },
    'react-native-screens': {
      platforms: {
        android: null, // disable Android platform auto linking
      },
    },
    'react-native-svg': {
      platforms: {
        android: null, // disable Android platform auto linking
      },
    },
    '@react-native-firebase/app': {
      platforms: {
        android: null, // disable Android platform auto linking
      },
    },
    '@react-native-firebase/messaging': {
      platforms: {
        android: null, // disable Android platform auto linking
      },
    },
    '@sentry/react-native': {
      platforms: {
        android: null, // disable Android platform auto linking
      },
    },
    'react-native-fs': {
      platforms: {
        android: null, // disable Android platform auto linking
      },
    },
    'react-native-image-picker': {
      platforms: {
        android: null, // disable Android platform auto linking
      },
    },
    'react-native-permissions': {
      platforms: {
        android: null, // disable Android platform auto linking
      },
    },
  },
};
