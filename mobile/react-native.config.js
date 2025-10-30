module.exports = {
  dependencies: {
    // Disable problematic packages that we don't need for testing
    '@react-native-community/netinfo': {
      platforms: {
        android: null,
      },
    },
    'react-native-keychain': {
      platforms: {
        android: null,
      },
    },
    '@react-native-firebase/app': {
      platforms: {
        android: null,
      },
    },
    '@react-native-firebase/messaging': {
      platforms: {
        android: null,
      },
    },
    '@sentry/react-native': {
      platforms: {
        android: null,
      },
    },
    'react-native-fs': {
      platforms: {
        android: null,
      },
    },
    'react-native-image-picker': {
      platforms: {
        android: null,
      },
    },
    'react-native-permissions': {
      platforms: {
        android: null,
      },
    },
  },
};
