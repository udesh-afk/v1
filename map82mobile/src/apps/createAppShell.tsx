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
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OTPLoginScreen from '../screens/Auth/OtpLoginScreen';
import { LoginScreen } from '../screens/Auth/LoginScreen';
import UnsupportedRoleScreen from '../screens/Auth/UnsupportedRoleScreen';
import { registerPush } from '../utils/push';

// Configure navigation for New Architecture (without react-native-screens)
// Note: enableScreens is handled automatically by React Navigation when using native stack navigators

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
    const { user, token, role, bootstrap, logout, isInitialized } = useAuthStore();
    const [isBootstrapping, setIsBootstrapping] = useState(true);

    useEffect(() => {
      (async () => {
        try {
          await bootstrap();

          // Register push notifications if authenticated
          if (token && user) {
            await registerPush(apiUrl, token).catch((err) => {
              console.warn('Push registration failed:', err);
            });
          }
        } catch (error) {
          console.error('Bootstrap error:', error);
        } finally {
          setIsBootstrapping(false);
        }
      })();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Show loading screen while bootstrapping
    if (isBootstrapping || !isInitialized) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#1E56D9" />
        </View>
      );
    }

    // Not authenticated - show login
    if (!user || !token || !role) {
      return (
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen
              name="OTPLogin"
              component={OTPLoginScreen}
              options={{ animation: 'slide_from_right' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      );
    }

    // Check if role is allowed in this app variant
    const normalizedRole = role.toLowerCase().replace(/\s+/g, '');
    const isRoleAllowed = allowedRoles.some(
      (allowedRole) => allowedRole.toLowerCase().replace(/\s+/g, '') === normalizedRole
    );

    if (!isRoleAllowed) {
      return (
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="UnsupportedRole">
              {() => (
                <UnsupportedRoleScreen
                  expectedVariant={variantName}
                  userRole={role}
                  onLogout={logout}
                />
              )}
            </Stack.Screen>
          </Stack.Navigator>
        </NavigationContainer>
      );
    }

    // Get the appropriate navigator for this role
    const Navigator = navigatorForRole(role);

    return (
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Main" component={Navigator} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  };

  return AppShell;
};

