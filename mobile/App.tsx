import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StudentStack } from './src/navigation/StudentStack';

function App(): JSX.Element {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <StudentStack />
    </SafeAreaProvider>
  );
}

export default App;
