import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../theme/theme';
import { AnimatedTabIcon } from '../components/AnimatedTabIcon';
import { LaundryManagerDashboard } from '../screens/staff/LaundryManagerDashboard';
import { LaundryManagerQRScannerScreen } from '../screens/staff/LaundryManagerQRScannerScreen';
import { LaundryManagerGatePassScreen } from '../screens/staff/LaundryManagerGatePassScreen';

const Tab = createBottomTabNavigator();

export const LaundryManagerTabsNavigator = () => {
  const insets = useSafeAreaInsets();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarActiveBackgroundColor: 'rgba(255, 107, 53, 0.08)',
        tabBarStyle: {
          display: 'none',
        },
        tabBarLabelStyle: {
          ...theme.tabBar.label,
        },
        tabBarIcon: ({ color, focused }) => {
          const icons: Record<string, string> = {
            LaundryManagerDashboard: 'home',
            LaundryManagerQRScanner: 'qr-code',
            LaundryManagerGatePass: 'log-in',
          };

          const iconName = icons[route.name] ?? 'ellipse';

          return (
            <AnimatedTabIcon
              name={iconName}
              focused={focused}
              color={color}
              size={focused ? 28 : 24}
            />
          );
        },
      })}>
      <Tab.Screen
        name="LaundryManagerDashboard"
        component={LaundryManagerDashboard}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarAccessibilityLabel: 'Dashboard',
        }}
      />
      <Tab.Screen
        name="LaundryManagerQRScanner"
        component={LaundryManagerQRScannerScreen}
        options={{
          tabBarLabel: 'Scan QR',
          tabBarAccessibilityLabel: 'Scan QR',
        }}
      />
      <Tab.Screen
        name="LaundryManagerGatePass"
        component={LaundryManagerGatePassScreen}
        options={{
          tabBarLabel: 'Gate Pass',
          tabBarAccessibilityLabel: 'Gate Pass',
        }}
      />
    </Tab.Navigator>
  );
};







