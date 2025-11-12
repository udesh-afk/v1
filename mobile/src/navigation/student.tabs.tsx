import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { theme } from '../theme/theme';
import { AnimatedTabIcon } from '../components/AnimatedTabIcon';
import { StudentDashboardScreen } from '../screens/student/DashboardScreen';
import { AttendanceScreen } from '../screens/student/AttendanceScreen';
import { NoticesScreen } from '../screens/student/NoticesScreen';
import { ProfileScreen } from '../screens/student/ProfileScreen';

const Tab = createBottomTabNavigator();

export const StudentTabsNavigator = () => {
  const insets = useSafeAreaInsets();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerStyle: {
          backgroundColor: theme.colors.primary, // Bright yellow header
        },
        headerTintColor: theme.colors.black, // Black icons/text on yellow
        headerTitleStyle: {
          fontWeight: theme.fontWeight.bold,
          fontSize: theme.fontSize.xl,
          letterSpacing: 0.15,
          color: theme.colors.black, // Black text on yellow
        },
        tabBarActiveTintColor: theme.colors.primary, // Yellow for active tabs
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarActiveBackgroundColor: 'rgba(255, 215, 0, 0.1)', // Light yellow background for active tab
        tabBarStyle: {
          backgroundColor: theme.colors.white,
          borderTopWidth: 0, // Remove border for cleaner look
          paddingBottom: Math.max(insets.bottom, theme.spacing.sm),
          paddingTop: theme.spacing.sm,
          height: 70 + Math.max(insets.bottom - theme.spacing.sm, 0), // Slightly taller for better touch targets
          elevation: 12, // Enhanced elevation for depth
          shadowColor: theme.colors.black,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.12,
          shadowRadius: 8,
          borderTopLeftRadius: theme.borderRadius.lg,
          borderTopRightRadius: theme.borderRadius.lg,
        },
        tabBarLabelStyle: {
          ...theme.tabBar.label,
          marginTop: -2,
        },
        tabBarIcon: ({ color, focused }) => {
          const icons: Record<string, string> = {
            Home: 'home',
            Attendance: 'calendar',
            Notices: 'notifications',
            Profile: 'person',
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
        name="Home"
        component={StudentDashboardScreen}
        options={{
          tabBarLabel: 'Home',
          headerShown: false, // Hide navigation header, use custom header in DashboardScreen
        }}
      />
      <Tab.Screen
        name="Attendance"
        component={AttendanceScreen}
        options={{
          tabBarLabel: 'Attendance',
          headerTitle: 'My Attendance',
        }}
      />
      <Tab.Screen
        name="Notices"
        component={NoticesScreen}
        options={{
          tabBarLabel: 'Notices',
          headerTitle: 'Notices',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          headerTitle: 'My Profile',
        }}
      />
    </Tab.Navigator>
  );
};

