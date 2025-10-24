import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { WardenDashboard } from '../screens/staff/WardenDashboard';
import { WardenAttendanceRoomsScreen } from '../screens/staff/WardenAttendanceRoomsScreen';
import { WardenChecklistScreen } from '../screens/staff/WardenChecklistScreen';
import { WardenRequestsScreen } from '../screens/staff/WardenRequestsScreen';
import { WardenStudentsScreen } from '../screens/staff/WardenStudentsScreen';

const Tab = createBottomTabNavigator();

export const WardenTabsNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarIcon: ({ color, size, focused }) => {
          let iconText: string;

          switch (route.name) {
            case 'WardenDashboard':
              iconText = focused ? '🏠' : '🏡';
              break;
            case 'WardenAttendance':
              iconText = focused ? '📅' : '📆';
              break;
            case 'WardenChecklist':
              iconText = focused ? '✅' : '📋';
              break;
            case 'WardenRequests':
              iconText = focused ? '🔔' : '📬';
              break;
            case 'WardenStudents':
              iconText = focused ? '👥' : '👤';
              break;
            default:
              iconText = '❓';
          }

          return <Text style={{ fontSize: size, color }}>{iconText}</Text>;
        },
      })}>
      <Tab.Screen
        name="WardenDashboard"
        component={WardenDashboard}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarAccessibilityLabel: 'Dashboard',
        }}
      />
      <Tab.Screen
        name="WardenAttendance"
        component={WardenAttendanceRoomsScreen}
        options={{
          tabBarLabel: 'Attendance',
          tabBarAccessibilityLabel: 'Attendance',
        }}
      />
      <Tab.Screen
        name="WardenChecklist"
        component={WardenChecklistScreen}
        options={{
          tabBarLabel: 'Checklist',
          tabBarAccessibilityLabel: 'Checklist',
        }}
      />
      <Tab.Screen
        name="WardenRequests"
        component={WardenRequestsScreen}
        options={{
          tabBarLabel: 'Requests',
          tabBarAccessibilityLabel: 'Requests',
        }}
      />
      <Tab.Screen
        name="WardenStudents"
        component={WardenStudentsScreen}
        options={{
          tabBarLabel: 'Students',
          tabBarAccessibilityLabel: 'Students',
        }}
      />
    </Tab.Navigator>
  );
};



