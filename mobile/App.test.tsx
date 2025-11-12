// Temporary test version of App.tsx
// This is to isolate the white screen issue

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

console.log('[App.test.tsx] Minimal test app loading...');

function TestApp(): React.JSX.Element {
  console.log('[App.test.tsx] Rendering minimal test UI');
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>MAP HMS Staff</Text>
      <Text style={styles.subtitle}>App is loading...</Text>
      <Text style={styles.debug}>If you see this, React Native is working!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  debug: {
    fontSize: 12,
    color: '#999',
    marginTop: 10,
  },
});

export default TestApp;





















