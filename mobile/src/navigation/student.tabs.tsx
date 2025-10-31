import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { theme } from '../theme/theme';
import { AnimatedTabIcon } from '../components/AnimatedTabIcon';
import { StudentDashboardScreen } from '../screens/student/DashboardScreen';
import { GatePassScreen } from '../screens/student/GatePassScreen';
import { AttendanceScreen } from '../screens/student/AttendanceScreen';
import { NoticesScreen } from '../screens/student/NoticesScreen';
import { ProfileScreen } from '../screens/student/ProfileScreen';

const Tab = createBottomTabNavigator();

export const StudentTabsNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: theme.colors.white,
        headerTitleStyle: {
          fontWeight: theme.fontWeight.bold,
          fontSize: theme.fontSize.xl,
          letterSpacing: 0.15,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarActiveBackgroundColor: 'rgba(255, 107, 53, 0.08)',
        tabBarStyle: {
          backgroundColor: theme.colors.white,
          borderTopWidth: 0, // Remove border for cleaner look
          paddingBottom: theme.spacing.sm,
          paddingTop: theme.spacing.sm,
          height: 70, // Slightly taller for better touch targets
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
            GatePass: 'log-out',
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
          headerTitle: 'MAP - HMS',
        }}
      />
      <Tab.Screen
        name="GatePass"
        component={GatePassScreen}
        options={{
          tabBarLabel: 'Gate Pass',
          headerTitle: 'Gate Pass',
          headerShown: false, // Let GatePassScreen handle its own header
        }}
        listeners={{
          tabPress: () => {
            console.log('[TabNavigator] Gate Pass tab pressed');
          },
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

