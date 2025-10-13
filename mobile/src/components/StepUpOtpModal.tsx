import React, {useState} from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import httpClient, {parseApiError} from '../utils/http';

interface StepUpOtpModalProps {
  visible: boolean;
  purpose: string; // 'rector_approval' | 'sensitive_action'
  onSuccess: () => void;
  onCancel: () => void;
}

const StepUpOtpModal: React.FC<StepUpOtpModalProps> = ({
  visible,
  purpose,
  onSuccess,
  onCancel,
}) => {
  const [otp, setOtp] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const handleSendOtp = async () => {
    setSending(true);
    try {
      await httpClient.post('/api/v1/auth/step-up-otp/send', {
        action: purpose,
      });
      setOtpSent(true);
      Alert.alert('OTP Sent', 'Please check your phone for the verification code');
    } catch (error) {
      const apiError = parseApiError(error);
      Alert.alert('Error', apiError.message);
    } finally {
      setSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length < 4) {
      Alert.alert('Invalid OTP', 'Please enter a valid OTP code');
      return;
    }

    setVerifying(true);
    try {
      await httpClient.post('/api/v1/auth/step-up-otp/verify', {
        action: purpose,
        otp,
      });
      // OTP verified successfully
      setOtp('');
      setOtpSent(false);
      onSuccess();
    } catch (error) {
      const apiError = parseApiError(error);
      Alert.alert('Verification Failed', apiError.message);
      setOtp('');
    } finally {
      setVerifying(false);
    }
  };

  const handleCancel = () => {
    setOtp('');
    setOtpSent(false);
    onCancel();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>🔐 Step-Up Authentication</Text>
          <Text style={styles.description}>
            This action requires additional verification. We'll send a one-time
            code to your registered phone number.
          </Text>

          {!otpSent ? (
            <>
              <TouchableOpacity
                style={[styles.button, styles.primaryButton]}
                onPress={handleSendOtp}
                disabled={sending}>
                {sending ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.buttonText}>Send OTP</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={handleCancel}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TextInput
                style={styles.input}
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChangeText={setOtp}
                keyboardType="number-pad"
                maxLength={6}
                autoFocus
              />

              <TouchableOpacity
                style={[styles.button, styles.primaryButton]}
                onPress={handleVerifyOtp}
                disabled={verifying || otp.length < 4}>
                {verifying ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.buttonText}>Verify & Continue</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.secondaryButton]}
                onPress={handleSendOtp}
                disabled={sending}>
                <Text style={styles.secondaryButtonText}>Resend OTP</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={handleCancel}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </>
          )}

          <Text style={styles.note}>
            Note: The OTP is valid for 5 minutes
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 14,
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: 4,
  },
  button: {
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: '#1E56D9',
  },
  secondaryButton: {
    backgroundColor: '#F3F4F6',
  },
  cancelButton: {
    backgroundColor: 'transparent',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButtonText: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '500',
  },
  note: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 12,
    fontStyle: 'italic',
  },
});

export default StepUpOtpModal;

