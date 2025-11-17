import React from 'react';
import { StatusBar, View, ActivityIndicator, Text } from 'react-native';
import { RootNavigator } from './src/navigation/RootNavigator';
import { ErrorBoundary } from './src/components/ErrorBoundary';

function App(): React.JSX.Element {
  return (
    <ErrorBoundary>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <RootNavigator />
    </ErrorBoundary>
  );
}

export default App;
