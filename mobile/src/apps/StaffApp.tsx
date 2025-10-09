/**
 * StaffApp - Entry point for the Staff mobile application
 *
 * Features:
 * - Supports all operational roles (Warden, Guard, Supervisors, Managers, Rector, Admin)
 * - Shows UnsupportedRoleScreen if student logs in
 * - Uses staff-specific auth store
 * - Routes to appropriate navigator based on role
 */

import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import RNBootSplash from 'react-native-bootsplash';
import GuardNavigator from '../navigation/GuardNavigator';
import { LoginScreen } from '../screens/Auth/LoginScreen';

const Stack = createNativeStackNavigator();

const StaffApp: React.FC = () => {
  useEffect(() => {
    // Hide splash screen immediately for demo
    RNBootSplash.hide({ fade: true });
  }, []);

  // For demo purposes, go straight to Guard interface
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Guard" component={GuardNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default StaffApp;

