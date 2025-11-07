import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TextInput, Button, Text, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { useAuthStore } from '../../store/auth';

export default function OtpLoginScreen(): JSX.Element {
  const { sendOtp: sendOtpAction, verifyOtp: verifyOtpAction, loading, error, otpSent, otpPhone, devOtp } = useAuthStore();
  const [phone, setPhone] = useState('+919900000999'); // Default for testing
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  useEffect(() => {
    // Auto-fill OTP in development
    if (devOtp && __DEV__) {
      setOtp(devOtp);
      Alert.alert('Development Mode', `OTP auto-filled: ${devOtp}`);
    }
  }, [devOtp]);

  const handleSendOtp = async () => {
    try {
      await sendOtpAction(phone);
      setTimer(300); // 5 minutes countdown
    } catch (err) {
      Alert.alert('Error', error || 'Failed to send OTP');
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 6) {
      Alert.alert('Invalid OTP', 'Please enter a 6-digit OTP');
      return;
    }
    try {
      await verifyOtpAction(phone, otp);
    } catch (err) {
      Alert.alert('Error', error || 'Invalid OTP');
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>MAP HMS Login</Text>
      <Text style={styles.subheading}>Login with Mobile Number</Text>

      {!otpSent ? (
        <>
          <View style={styles.field}>
            <Text style={styles.label}>Mobile Number</Text>
            <TextInput
              style={styles.input}
              autoCapitalize="none"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
              placeholder="Enter your mobile number"
              editable={!loading}
            />
            <Text style={styles.hint}>Enter with country code (e.g., +919900000999)</Text>
          </View>

          {error && <Text style={styles.errorText}>{error}</Text>}

          <View style={styles.button}>
            <Button
              title={loading ? 'Sending OTP...' : 'Send OTP'}
              onPress={handleSendOtp}
              disabled={loading || !phone}
              color="#1E56D9"
            />
            {loading && <ActivityIndicator style={styles.spinner} size="small" color="#1E56D9" />}
          </View>
        </>
      ) : (
        <>
          <View style={styles.successBox}>
            <Text style={styles.successText}>✅ OTP Sent to {otpPhone}</Text>
            <Text style={styles.successSubtext}>Valid for {formatTime(timer)}</Text>
            {devOtp && __DEV__ && (
              <Text style={styles.devOtpText}>🔧 Dev OTP: {devOtp}</Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Enter OTP</Text>
            <TextInput
              style={[styles.input, styles.otpInput]}
              keyboardType="number-pad"
              maxLength={6}
              value={otp}
              onChangeText={setOtp}
              placeholder="000000"
              editable={!loading}
              autoFocus
            />
          </View>

          {error && <Text style={styles.errorText}>{error}</Text>}

          <View style={styles.button}>
            <Button
              title={loading ? 'Verifying...' : 'Verify & Login'}
              onPress={handleVerifyOtp}
              disabled={loading || otp.length !== 6}
              color="#1E56D9"
            />
            {loading && <ActivityIndicator style={styles.spinner} size="small" color="#1E56D9" />}
          </View>

          <TouchableOpacity
            style={styles.resendButton}
            onPress={handleSendOtp}
            disabled={timer > 0 || loading}
          >
            <Text style={[styles.resendText, (timer > 0 || loading) && styles.resendTextDisabled]}>
              {timer > 0 ? `Resend OTP in ${formatTime(timer)}` : 'Resend OTP'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              setOtp('');
              useAuthStore.setState({ otpSent: false, otpPhone: null, devOtp: null, error: undefined });
            }}
          >
            <Text style={styles.backText}>← Change Number</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    gap: 16,
    backgroundColor: '#f8f8f8',
  },
  heading: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#1E56D9',
  },
  subheading: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    color: '#666',
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D0D4DD',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#fff',
    fontSize: 16,
  },
  otpInput: {
    fontSize: 24,
    letterSpacing: 8,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  hint: {
    fontSize: 12,
    color: '#888',
  },
  button: {
    marginTop: 24,
  },
  errorText: {
    color: '#EF4444',
    textAlign: 'center',
    marginTop: 10,
    fontSize: 14,
  },
  spinner: {
    marginTop: 10,
  },
  successBox: {
    backgroundColor: '#D1FAE5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  successText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#065F46',
    marginBottom: 4,
  },
  successSubtext: {
    fontSize: 14,
    color: '#047857',
  },
  devOtpText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F59E0B',
    marginTop: 8,
    letterSpacing: 2,
  },
  resendButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  resendText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E56D9',
  },
  resendTextDisabled: {
    color: '#999',
  },
  backButton: {
    marginTop: 8,
    alignItems: 'center',
  },
  backText: {
    fontSize: 14,
    color: '#666',
  },
});

