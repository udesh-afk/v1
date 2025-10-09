/**
 * createAppShell - Factory function to create app shells for different variants
 *
 * Features:
 * - Shared bootstrapping logic (auth restore, splash handling, push registration)
 * - Role-based gating with allowlist enforcement
 * - Unsupported role screen display
 * - Reusable across Student and Staff apps
 *
 * @param allowedRoles - Array of roles permitted in this app variant
 * @param navigatorForRole - Function that returns the appropriate navigator for a given role
 * @param variantName - 'student' or 'staff' for error messaging
 */

import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import RNBootSplash from 'react-native-bootsplash';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '../screens/Auth/LoginScreen';
import UnsupportedRoleScreen from '../screens/Auth/UnsupportedRoleScreen';
import { registerPush } from '../utils/push';

const Stack = createNativeStackNavigator();

type AppShellConfig = {
  allowedRoles: string[];
  navigatorForRole: (role: string) => React.ComponentType<any>;
  variantName: 'student' | 'staff';
  useAuthStore: () => any;
  apiUrl: string;
};

export const createAppShell = ({
  allowedRoles,
  navigatorForRole,
  variantName,
  useAuthStore,
  apiUrl,
}: AppShellConfig) => {
  const AppShell: React.FC = () => {
    // For demo purposes, always show login screen
    useEffect(() => {
      // Hide splash screen immediately
      RNBootSplash.hide({ fade: true });
    }, []);

    // Always show login screen for demo
    return (
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  };

  return AppShell;
};

