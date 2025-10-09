import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet } from 'react-native';

export type SuperAdminStackParamList = {
  Dashboard: undefined;
  Tenants: undefined;
  Users: undefined;
  Reports: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<SuperAdminStackParamList>();

const SuperAdminDashboard = () => (
  <View style={styles.container}>
    <Text style={styles.title}>Super Admin Dashboard</Text>
    <Text style={styles.subtitle}>Coming Soon</Text>
  </View>
);

const SuperAdminNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#1E56D9',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}>
      <Stack.Screen
        name="Dashboard"
        component={SuperAdminDashboard}
        options={{ title: 'Super Admin' }}
      />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
});

export default SuperAdminNavigator;
