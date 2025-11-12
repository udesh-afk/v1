import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function SupervisorDashboardScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Supervisor Dashboard</Text>
      <Text style={styles.subtitle}>View and manage operations</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F5F5F5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
});

