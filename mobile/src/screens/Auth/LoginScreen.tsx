import React, { useState } from 'react';
import { View, StyleSheet, TextInput, Button, Text } from 'react-native';
import { useAuthStore } from '../../store/auth';

export function LoginScreen(): JSX.Element {
  const { login, loading, error } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [genericError, setGenericError] = useState<string | undefined>(undefined);

  const onSubmit = async () => {
    setGenericError(undefined);
    try {
      await login(email, password);
    } catch (err) {
      setGenericError((err as { title?: string }).title ?? 'Login failed');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        MAP HMS
      </Text>

      <View style={styles.field}>
        <Text>Email</Text>
        <TextInput
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          placeholder="Enter email"
        />
      </View>

      <View style={styles.field}>
        <Text>Password</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          placeholder="Enter password"
        />
      </View>

      {error || genericError ? (
        <Text style={styles.error}>{error ?? genericError}</Text>
      ) : null}

      <View style={styles.button}>
        <Button title={loading ? 'Signing in…' : 'Sign In'} onPress={onSubmit} disabled={loading} />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    gap: 16,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
    color: '#1E56D9',
  },
  field: {
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D0D4DD',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },
  button: {
    marginTop: 16,
  },
  error: {
    color: 'red',
    textAlign: 'center',
    marginTop: 8,
  },
});

