import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import {useGateStore} from '../../store/gate';
import {getHostelId} from '../../utils/device';
import type {ApiError} from '../../utils/http';
import {QRScanner} from '../../components/QRScanner';
import {qrScannerService} from '../../services/QRScannerService';

const GateIn = () => {
  const {gateIn} = useGateStore();

  const [studentUid, setStudentUid] = useState('');
  const [method, setMethod] = useState<'otp' | 'manual'>('manual');
  const [otpCode, setOtpCode] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);

  const handleQRScan = (payload: string) => {
    setShowQRScanner(false);

    const studentData = qrScannerService.parseStudentQR(payload);

    if (!studentData) {
      Alert.alert('Invalid QR', 'This QR code does not belong to a MAP HMS student.');
      return;
    }

    if (!qrScannerService.isQRValid(studentData)) {
      Alert.alert('Expired QR', 'This QR code has expired. Ask the student to refresh their pass.');
      return;
    }

    setStudentUid(studentData.student_uid?.toUpperCase());

    Alert.alert(
      'QR Scanned',
      `Student UID ${studentData.student_uid} scanned successfully. Confirm details before recording entry.`
    );
  };

  const handleOpenQRScanner = async () => {
    const hasPermission = await qrScannerService.requestCameraPermission();
    if (hasPermission) {
      setShowQRScanner(true);
    } else {
      Alert.alert('Permission Denied', 'Camera permission is required to scan QR codes');
    }
  };

  const handleSubmit = async () => {
    if (!studentUid.trim()) {
      Alert.alert('Error', 'Please enter Student UID');
      return;
    }

    if (method === 'otp' && !otpCode.trim()) {
      Alert.alert('Error', 'Please enter OTP code');
      return;
    }

    setLoading(true);
    try {
      const result = await gateIn({
        student_uid: studentUid.trim(),
        method,
        otp_code: otpCode.trim() || undefined,
        note: note.trim() || undefined,
        hostel_id: getHostelId(),
      });

      const lateText =
        result.late_minutes > 0 ? `\n⚠️ Late by ${result.late_minutes} minutes` : '\n✓ On time';
      const verifiedText =
        method === 'manual' ? '\n📝 Manual verification recorded' : '';

      Alert.alert(
        'Success',
        `Student IN recorded successfully${lateText}${verifiedText}`,
        [
          {
            text: 'OK',
            onPress: () => {
              setStudentUid('');
              setOtpCode('');
              setNote('');
            },
          },
        ],
      );
    } catch (error) {
      const apiError = error as ApiError;
      
      // Check if action was queued offline
      if (apiError.message === 'Offline - queued for retry') {
        Alert.alert(
          '📡 Queued for Sync',
          'You are offline. This entry record will be synced when connection is restored.',
          [
            {
              text: 'OK',
              onPress: () => {
                setStudentUid('');
                setOtpCode('');
                setNote('');
              },
            },
          ],
        );
        setLoading(false);
        return;
      }
      
      Alert.alert('Error', apiError.message || 'Failed to record IN');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.label}>Student UID *</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={[styles.input, {flex: 1}]}
            value={studentUid}
            onChangeText={setStudentUid}
            placeholder="Enter student UID"
            autoCapitalize="characters"
            editable={!loading}
          />
          <TouchableOpacity
            style={styles.qrButton}
            onPress={handleOpenQRScanner}
            disabled={loading}>
            <Text style={styles.qrButtonText}>📷 Scan</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Verification Method *</Text>
        <View style={styles.methodContainer}>
          <TouchableOpacity
            style={[
              styles.methodButton,
              method === 'manual' && styles.methodButtonActive,
            ]}
            onPress={() => setMethod('manual')}
            disabled={loading}>
            <Text
              style={[
                styles.methodText,
                method === 'manual' && styles.methodTextActive,
              ]}>
              Manual
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.methodButton,
              method === 'otp' && styles.methodButtonActive,
            ]}
            onPress={() => setMethod('otp')}
            disabled={loading}>
            <Text
              style={[
                styles.methodText,
                method === 'otp' && styles.methodTextActive,
              ]}>
              OTP
            </Text>
          </TouchableOpacity>
        </View>

        {method === 'otp' && (
          <>
            <Text style={styles.label}>OTP Code *</Text>
            <TextInput
              style={styles.input}
              value={otpCode}
              onChangeText={setOtpCode}
              placeholder="Enter 6-digit OTP"
              keyboardType="number-pad"
              maxLength={6}
              editable={!loading}
            />
          </>
        )}

        <Text style={styles.label}>Note (Optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={note}
          onChangeText={setNote}
          placeholder="Add any notes..."
          multiline
          numberOfLines={3}
          editable={!loading}
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.buttonText}>Record IN</Text>
          )}
        </TouchableOpacity>
      </View>

      <QRScanner
        visible={showQRScanner}
        onScan={handleQRScan}
        onClose={() => setShowQRScanner(false)}
        instructions="Scan MAP HMS student ID to mark entry."
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  methodContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  methodButton: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  methodButtonActive: {
    backgroundColor: '#1E56D9',
    borderColor: '#1E56D9',
  },
  methodText: {
    fontSize: 16,
    color: '#666',
  },
  methodTextActive: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#1E56D9',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  qrButton: {
    backgroundColor: '#10B981',
    padding: 12,
    borderRadius: 8,
    justifyContent: 'center',
    minWidth: 80,
  },
  qrButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default GateIn;

