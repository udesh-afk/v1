import React, { useState } from 'react';
import { View, StyleSheet, TextInput, Button } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormValues } from '../../validation/login';
import { useAuthStore } from '../../store/auth';
import { Text } from '../../components/outpass/Text';

export function LoginScreen(): JSX.Element {
  const { login, loading, error } = useAuthStore();
  const [genericError, setGenericError] = useState<string | undefined>(undefined);

  const {
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: '',
      password: '',
    },
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setGenericError(undefined);
    try {
      await login(email, password);
    } catch (err) {
      setGenericError((err as { title?: string }).title ?? 'Login failed');
    }
  });

  return (
    <View style={styles.container}>
      <Text variant="title" style={styles.heading}>
        MAP HMS
      </Text>

      <View style={styles.field}>
        <Text>Email</Text>
        <TextInput
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
          onChangeText={(value) => setValue('email', value)}
        />
        {errors.email ? <Text color="danger">{errors.email.message}</Text> : null}
      </View>

      <View style={styles.field}>
        <Text>Password</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          onChangeText={(value) => setValue('password', value)}
        />
        {errors.password ? <Text color="danger">{errors.password.message}</Text> : null}
      </View>

      {error || genericError ? (
        <Text color="danger">{error ?? genericError}</Text>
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
    textAlign: 'center',
    marginBottom: 12,
  },
  field: {
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D0D4DD',
    borderRadius: 12,
    padding: 12,
  },
  button: {
    marginTop: 16,
  },
});

