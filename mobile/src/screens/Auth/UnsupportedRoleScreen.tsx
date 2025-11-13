import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { isStudentApp } from '../../config/app.config';

export const UnsupportedRoleScreen: React.FC = () => {
  const expectedRole = isStudentApp() ? 'student' : 'staff';
  const currentApp = isStudentApp() ? 'Student' : 'Staff';

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Ionicons
          name="alert-circle-outline"
          size={64}
          color="#ff4444"
          style={styles.icon}
        />
        <Text style={styles.title}>Unsupported Role</Text>
        <Text style={styles.message}>
          This is the {currentApp} app. Please use the {expectedRole === 'student' ? 'Staff' : 'Student'} app to access your account.
        </Text>
        <Text style={styles.subMessage}>
          Your account role doesn't match this app variant.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    alignItems: 'center',
    maxWidth: 300,
  },
  icon: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
    textAlign: 'center',
  },
  subMessage: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});
