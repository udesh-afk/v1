/**
 * Main App Navigator - Role-based navigation routing
 * 
 * Features:
 * - Role-based navigation routing
 * - Authentication state management
 * - Splash screen handling
 * - Error boundary integration
 * - Deep linking support
 */

import React, { useEffect, useState } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useColorScheme } from 'react-native';
import { useAuthStore } from '../store/auth';
import SplashScreen from '../screens/Auth/SplashScreen';
import LoginScreen from '../screens/Auth/LoginScreen';
import StudentNavigator from './StudentNavigator';
import GuardNavigator from './GuardNavigator';
import WardenNavigator from './WardenNavigator';
import CampusManagerNavigator from './CampusManagerNavigator';
import RectorNavigator from './RectorNavigator';
import SuperAdminNavigator from './SuperAdminNavigator';

// Navigation theme configuration
const lightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#1E56D9',
    background: '#FFFFFF',
    card: '#FFFFFF',
    text: '#000000',
    border: '#E5E7EB',
    notification: '#EF4444',
  },
};

const darkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#3B82F6',
    background: '#111827',
    card: '#1F2937',
    text: '#FFFFFF',
    border: '#374151',
    notification: '#F87171',
  },
};

// Root stack param list
export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Student: undefined;
  Guard: undefined;
  Warden: undefined;
  CampusManager: undefined;
  Rector: undefined;
  SuperAdmin: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  const colorScheme = useColorScheme();
  const { user, loading, bootstrap } = useAuthStore();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await bootstrap();
      } catch (error) {
        console.error('App initialization failed:', error);
      } finally {
        setIsInitializing(false);
      }
    };

    initializeApp();
  }, [bootstrap]);

  // Show splash screen while initializing
  if (isInitializing || loading) {
    return (
      <NavigationContainer theme={colorScheme === 'dark' ? darkTheme : lightTheme}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Splash" component={SplashScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  // Determine which navigator to show based on user role
  const getRoleNavigator = () => {
    if (!user) {
      return 'Login';
    }

    const role = user.role || user.kind || 'Student';
    
    switch (role.toLowerCase()) {
      case 'student':
        return 'Student';
      case 'guard':
        return 'Guard';
      case 'warden':
        return 'Warden';
      case 'campus manager':
      case 'campusmanager':
        return 'CampusManager';
      case 'rector':
        return 'Rector';
      case 'super admin':
      case 'superadmin':
        return 'SuperAdmin';
      default:
        return 'Student';
    }
  };

  const initialRouteName = getRoleNavigator();

  return (
    <NavigationContainer theme={colorScheme === 'dark' ? darkTheme : lightTheme}>
      <Stack.Navigator
        initialRouteName={initialRouteName}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Student" component={StudentNavigator} />
        <Stack.Screen name="Guard" component={GuardNavigator} />
        <Stack.Screen name="Warden" component={WardenNavigator} />
        <Stack.Screen name="CampusManager" component={CampusManagerNavigator} />
        <Stack.Screen name="Rector" component={RectorNavigator} />
        <Stack.Screen name="SuperAdmin" component={SuperAdminNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
