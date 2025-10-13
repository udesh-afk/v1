import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuthStore } from '../../store/auth';
import { isBiometricsAvailable, getBiometryType } from '../../lib/secure-storage';
import { useNavigation } from '@react-navigation/native';

const OTP_LENGTH = 6;
const OTP_EXPIRY_SECONDS = 5 * 60; // 5 minutes

const OTPLoginScreen: React.FC = () => {
  const {
    sendOtp,
    verifyOtp,
    otpSent,
    otpPhone,
    devOtp,
    loading,
    error,
    clearError,
  } = useAuthStore();

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(0);
  const [showDevOtpHint, setShowDevOtpHint] = useState(false);
  const [biometryType, setBiometryType] = useState<string | null>(null);
  const navigation = useNavigation<any>();

  // Derived state
  const isOtpValid = useMemo(() => otp.length === OTP_LENGTH, [otp]);
  const isPhoneValid = useMemo(() => /^\d{10}$/.test(phone.replace(/\D/g, '')), [phone]);

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (otpSent && timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [otpSent, timer]);

  useEffect(() => {
    let timeout: NodeJS.Timeout | undefined;

    // Show dev OTP hint automatically in development mode
    if (__DEV__ && devOtp) {
      setShowDevOtpHint(true);
      timeout = setTimeout(() => setShowDevOtpHint(false), 10000);
    }

    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [devOtp]);

  useEffect(() => {
    (async () => {
      if (await isBiometricsAvailable()) {
        const type = await getBiometryType();
        if (type) {
          switch (type) {
            case 'TouchID':
              setBiometryType('Touch ID');
              break;
            case 'FaceID':
              setBiometryType('Face ID');
              break;
            default:
              setBiometryType('Biometrics');
          }
        }
      }
    })();
  }, []);

  const handleSendOtp = async () => {
    // Strip all non-digit characters to avoid formatting issues before validation/API call
    const sanitizedPhone = phone.replace(/\D/g, '');
    if (!/^\d{10}$/.test(sanitizedPhone)) {
      Alert.alert('Invalid number', 'Please enter a valid 10-digit mobile number');
      return;
    }

    try {
      await sendOtp(`+91${sanitizedPhone}`);
      setTimer(OTP_EXPIRY_SECONDS);
      setOtp('');
      clearError();
    } catch (err: any) {
      Alert.alert(
        'Failed to send OTP',
        err?.detail || err?.message || 'Please try again'
      );
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpSent || !otpPhone) {
      Alert.alert('Send OTP first', 'Please send an OTP before verifying');
      return;
    }

    if (!isOtpValid) {
      Alert.alert('Invalid OTP', 'Enter the 6-digit OTP received on your phone');
      return;
    }

    try {
      await verifyOtp(otpPhone, otp);
      clearError();
    } catch (err: any) {
      Alert.alert(
        'Invalid OTP',
        err?.detail || err?.message || 'Please try again'
      );
    }
  };

  const handleResend = () => {
    // Prevent spamming the endpoint; respect the cooldown timer
    if (timer > 0) {
      return;
    }
    handleSendOtp();
  };

  const handleChangeNumber = () => {
    setOtp('');
    setTimer(0);
    useAuthStore.setState({ otpSent: false, otpPhone: null, devOtp: null });
    clearError();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.appName}>MAP HMS</Text>
          <Text style={styles.subtitle}>Secure OTP Login</Text>
        </View>

        {!otpSent ? (
          <View style={styles.card}>
            <Text style={styles.label}>Mobile Number</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter 10-digit mobile number"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={(text) => {
                clearError();
                setPhone(text.replace(/[^\d]/g, ''));
              }}
              maxLength={10}
              editable={!loading}
              accessibilityLabel="Mobile number"
              accessibilityHint="Enter the mobile number registered with your account"
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TouchableOpacity
              style={[styles.primaryButton, (!isPhoneValid || loading) && styles.disabledButton]}
              onPress={handleSendOtp}
              disabled={!isPhoneValid || loading}
              accessibilityRole="button"
              accessibilityLabel="Send one time password"
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>Send OTP</Text>
              )}
            </TouchableOpacity>

            <Text style={styles.helperText}>
              OTP will be sent via SMS. You may need {biometryType ? `${biometryType} or ` : ''}SMS to complete sensitive actions.
            </Text>
          </View>
        ) : (
          <View style={styles.card}>
            <View style={styles.otpHeader}>
              <Text style={styles.label}>Enter OTP</Text>
              <TouchableOpacity onPress={handleChangeNumber}>
                <Text style={styles.changeNumber}>Change number</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.otpHint}>OTP sent to {otpPhone}</Text>

            <TextInput
              style={[styles.input, styles.otpInput]}
              value={otp}
              onChangeText={(text) => {
                clearError();
                setOtp(text.replace(/[^\d]/g, '').slice(0, OTP_LENGTH));
              }}
              keyboardType="number-pad"
              maxLength={OTP_LENGTH}
              placeholder="000000"
              autoFocus
              accessibilityLabel="One time password"
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TouchableOpacity
              style={[styles.primaryButton, (!isOtpValid || loading) && styles.disabledButton]}
              onPress={handleVerifyOtp}
              disabled={!isOtpValid || loading}
              accessibilityRole="button"
              accessibilityLabel="Verify one time password"
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>Verify & Continue</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleResend}
              disabled={timer > 0 || loading}
              accessibilityRole="button"
              accessibilityLabel="Resend one time password"
            >
              <Text style={styles.resendText}>
                {timer > 0 ? `Resend OTP in ${Math.floor(timer / 60)}:${(timer % 60).toString().padStart(2, '0')}` : 'Resend OTP'}
              </Text>
            </TouchableOpacity>

            {__DEV__ && devOtp && showDevOtpHint ? (
              <View style={styles.devHint}>
                <Text style={styles.devHintTitle}>Development OTP</Text>
                <Text style={styles.devHintValue}>{devOtp}</Text>
              </View>
            ) : null}
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Need help? Contact your Campus Manager.</Text>
          <Text style={styles.footerVersion}>Version 1.0.0 · Secure OTP Login</Text>
          {/* TODO: Link to help center when available */}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  content: {
    flexGrow: 1,
    paddingVertical: 32,
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  appName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1E56D9',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#111827',
    marginBottom: 12,
  },
  otpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  changeNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E56D9',
  },
  otpHint: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 12,
  },
  otpInput: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 12,
    textAlign: 'center',
  },
  primaryButton: {
    backgroundColor: '#1E56D9',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.5,
  },
  helperText: {
    marginTop: 16,
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
  },
  errorText: {
    color: '#DC2626',
    marginBottom: 8,
  },
  resendText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E56D9',
    textAlign: 'center',
    marginTop: 16,
  },
  devHint: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
  },
  devHintTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4338CA',
    marginBottom: 4,
  },
  devHintValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#4338CA',
    letterSpacing: 4,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#6B7280',
  },
  footerVersion: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
  },
});

export default OTPLoginScreen;
