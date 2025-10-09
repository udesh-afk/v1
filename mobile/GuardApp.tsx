/**
 * GuardApp - Direct entry point for Guard functionality
 * This bypasses all authentication and goes straight to Guard interface
 */

import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import RNBootSplash from 'react-native-bootsplash';
import GuardNavigator from './src/navigation/GuardNavigator';

const Stack = createNativeStackNavigator();

const GuardApp: React.FC = () => {
  useEffect(() => {
    // Hide splash screen immediately
    RNBootSplash.hide({ fade: true });
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Guard" component={GuardNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default GuardApp;

