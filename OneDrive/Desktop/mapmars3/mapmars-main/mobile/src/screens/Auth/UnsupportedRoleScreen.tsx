/**
 * UnsupportedRoleScreen - Shown when a user with an unsupported role logs in
 *
 * Features:
 * - Clear messaging about why access is denied
 * - Guidance to download the correct app variant
 * - Logout button to clear auth state
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

type UnsupportedRoleScreenProps = {
  expectedVariant: 'student' | 'staff';
  userRole: string;
  onLogout: () => void;
};

const UnsupportedRoleScreen: React.FC<UnsupportedRoleScreenProps> = ({
  expectedVariant,
  userRole,
  onLogout,
}) => {
  const message = expectedVariant === 'student'
    ? `This is the Student App. Your role (${userRole}) requires the Staff App. Please download and install the MAP HMS Staff App from your app store.`
    : 'This is the Staff App. Student accounts must use the Student App. Please download and install the MAP HMS Student App from your app store.';

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.icon}>🚫</Text>
        <Text style={styles.title}>Unsupported Role</Text>
        <Text style={styles.message}>{message}</Text>

        <TouchableOpacity
          style={styles.button}
          onPress={onLogout}
          accessibilityLabel="Logout button"
        >
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  content: {
    maxWidth: 400,
    alignItems: 'center',
  },
  icon: {
    fontSize: 64,
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  button: {
    backgroundColor: '#1E56D9',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 120,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default UnsupportedRoleScreen;

