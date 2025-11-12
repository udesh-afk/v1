import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { APP_CONFIG, isStudentApp } from '../../config/app.config';
import { normalizePhone, validatePhoneFlexible } from '../../utils/validation';

// Test credentials for development (bypass OTP)
const TEST_CREDENTIALS = {
  student: { phone: '9999999999', otp: '123456' },
  staff: { phone: '8888888888', otp: '123456' },
};

export const LoginScreen = () => {
  const [phone, setPhone] = useState('');
  const [otp, setOTP] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  
  const { sendOTP, verifyOTP, isLoading, error, clearError } = useAuthStore();

  const handleSendOTP = async () => {
    // Validate phone number format
    const validation = validatePhoneFlexible(phone);
    if (!validation.isValid) {
      Alert.alert('Error', validation.error || 'Please enter a valid phone number');
      return;
    }

    // Normalize phone number to backend format (+911234567891)
    const normalizedPhone = normalizePhone(phone);

    // Test mode - bypass for specific phone numbers (check both original and normalized)
    const testCred = isStudentApp() ? TEST_CREDENTIALS.student : TEST_CREDENTIALS.staff;
    // Extract last 10 digits for test comparison
    const phoneDigits = phone.replace(/\D/g, '').slice(-10);
    if (phoneDigits === testCred.phone || normalizedPhone.endsWith(testCred.phone)) {
      setOtpSent(true);
      Alert.alert('Test Mode', `Test OTP: ${testCred.otp}`);
      return;
    }

    try {
      const response = await sendOTP(normalizedPhone);
      if (response.success) {
        setOtpSent(true);
        Alert.alert('Success', response.message || 'OTP sent successfully');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      Alert.alert('Error', 'Please enter a valid 6-digit OTP');
      return;
    }

    // Normalize phone number to backend format (+911234567891)
    const normalizedPhone = normalizePhone(phone);

    try {
      await verifyOTP(normalizedPhone, otp);
      // Navigation will be handled by the root navigator
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleResendOTP = () => {
    setOTP('');
    setOtpSent(false);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            {/* Logo - Image Based */}
            <View style={styles.logoContainer}>
              <Image 
                source={require('../../assets/map-logo.png')} 
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.title}>Hostel Management System</Text>
            <Text style={styles.subtitle}>
              {isStudentApp() ? 'Student App' : 'Staff App'}
            </Text>
            <View style={styles.testInfo}>
              <Text style={styles.testInfoText}>
                🧪 Test Login: +919876543211 / OTP: 123456
              </Text>
            </View>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Phone Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Phone Number</Text>
              <TextInput
                style={[styles.input, otpSent && styles.inputDisabled]}
                placeholder="Enter phone number (+91 1234567891 or 1234567891)"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                editable={!otpSent && !isLoading}
              />
            </View>

            {/* OTP Input */}
            {otpSent && (
              <View style={styles.inputContainer}>
                <Text style={styles.label}>OTP</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter 6-digit OTP"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={setOTP}
                  editable={!isLoading}
                  autoFocus
                />
              </View>
            )}

            {/* Error Message */}
            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Buttons */}
            {!otpSent ? (
              <TouchableOpacity
                style={[styles.button, isLoading && styles.buttonDisabled]}
                onPress={handleSendOTP}
                disabled={isLoading}>
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Send OTP</Text>
                )}
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity
                  style={[styles.button, isLoading && styles.buttonDisabled]}
                  onPress={handleVerifyOTP}
                  disabled={isLoading}>
                  {isLoading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.buttonText}>Verify & Login</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.linkButton}
                  onPress={handleResendOTP}
                  disabled={isLoading}>
                  <Text style={styles.linkText}>Resend OTP</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Version {APP_CONFIG.APP_VERSION}
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 16,
  },
  testInfo: {
    backgroundColor: '#FFF5F2',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFCBB8',
    marginTop: 16,
  },
  testInfoText: {
    fontSize: 12,
    color: '#B33818',
    textAlign: 'center',
    fontWeight: '600',
  },
  form: {
    marginBottom: 32,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: '#333',
  },
  inputDisabled: {
    backgroundColor: '#f5f5f5',
    color: '#999',
  },
  button: {
    backgroundColor: '#FF6B35',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  linkButton: {
    padding: 16,
    alignItems: 'center',
  },
  linkText: {
    color: '#FF6B35',
    fontSize: 16,
    fontWeight: '600',
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#c62828',
    fontSize: 14,
  },
  footer: {
    alignItems: 'center',
    marginTop: 32,
  },
  footerText: {
    color: '#999',
    fontSize: 14,
  },
});

