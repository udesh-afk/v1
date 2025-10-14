import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet } from 'react-native';

export type CampusManagerStackParamList = {
  Dashboard: undefined;
  Students: undefined;
  Rooms: undefined;
  Reports: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<CampusManagerStackParamList>();

const CampusManagerDashboard = () => (
  <View style={styles.container}>
    <Text style={styles.title}>Campus Manager Dashboard</Text>
    <Text style={styles.subtitle}>Coming Soon</Text>
  </View>
);

const CampusManagerNavigator = () => {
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
        component={CampusManagerDashboard}
        options={{ title: 'Campus Manager' }}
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

export default CampusManagerNavigator;
