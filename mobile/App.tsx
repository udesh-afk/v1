import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import GuardNavigator from './src/navigation/GuardNavigator';

const App = () => {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <GuardNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

export default App;
