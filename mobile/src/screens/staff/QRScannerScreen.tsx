import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Vibration,
} from 'react-native';
import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { useOfflineStore } from '../../store/offline.store';

interface QRScannerScreenProps {
  navigation: any;
  route: any;
}

interface ScannedStudent {
  student_uid: string;
  name: string;
  hostel_name?: string;
  tenant_id: string;
  has_approved_pass: boolean;
  pass_details?: {
    purpose: string;
    out_date: string;
    out_time: string;
    expected_in_date: string;
    expected_in_time: string;
  };
}

export const QRScannerScreen: React.FC<QRScannerScreenProps> = ({ navigation, route }) => {
  const { user } = useAuthStore();
  const { addToQueue, isOnline } = useOfflineStore();
  const [hasPermission, setHasPermission] = useState(false);
  const [isScanning, setIsScanning] = useState(true);
  const [scannedData, setScannedData] = useState<ScannedStudent | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const device = useCameraDevice('back');
  const action = route.params?.action || 'exit'; // 'exit' or 'entry'

  useEffect(() => {
    checkCameraPermission();
  }, []);

  const checkCameraPermission = async () => {
    const permission = await Camera.requestCameraPermission();
    setHasPermission(permission === 'granted');
    
    if (permission === 'denied') {
      Alert.alert(
        'Camera Permission Required',
        'Please enable camera access in settings to scan QR codes.',
        [
          { text: 'Cancel', onPress: () => navigation.goBack() },
          { text: 'Open Settings', onPress: () => Camera.requestCameraPermission() },
        ]
      );
    }
  };

  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: (codes) => {
      if (!isScanning || isProcessing) return;
      
      const code = codes[0];
      if (code?.value) {
        handleQRScanned(code.value);
      }
    },
  });

  const handleQRScanned = async (qrValue: string) => {
    setIsScanning(false);
    setIsProcessing(true);
    Vibration.vibrate(100);

    try {
      // Parse QR data
      const qrData = JSON.parse(qrValue);
      
      // Validate QR format
      if (qrData.type !== 'MAP_STUDENT_ID') {
        Alert.alert('Invalid QR Code', 'This is not a valid MAP HMS student QR code.');
        resetScanner();
        return;
      }

      // Verify tenant match
      if (user?.tenant_id && qrData.tenant_id !== user.tenant_id) {
        Alert.alert('Invalid Student', 'This student belongs to a different institution.');
        resetScanner();
        return;
      }

      // Fetch student details and verify pass
      await verifyStudentAndPass(qrData.student_uid);
      
    } catch (error) {
      console.error('QR scan error:', error);
      Alert.alert('Scan Error', 'Unable to process QR code. Please try manual entry.');
      resetScanner();
    }
  };

  const verifyStudentAndPass = async (studentUid: string) => {
    try {
      const response = await apiService.get<{ data: ScannedStudent }>(
        `/gate/verify-student/${studentUid}`
      );

      const studentData = response.data;
      setScannedData(studentData);
      setIsProcessing(false);

      // Show confirmation dialog
      showConfirmationDialog(studentData);
      
    } catch (error: any) {
      setIsProcessing(false);
      
      if (error.response?.status === 404) {
        Alert.alert('Student Not Found', 'No student found with this QR code.');
      } else {
        Alert.alert('Verification Failed', 'Unable to verify student. Please try again.');
      }
      
      resetScanner();
    }
  };

  const showConfirmationDialog = (student: ScannedStudent) => {
    const actionText = action === 'exit' ? 'Exit' : 'Entry';
    
    let message = `Student: ${student.name}\n`;
    message += `ID: ${student.student_uid}\n`;
    if (student.hostel_name) {
      message += `Hostel: ${student.hostel_name}\n`;
    }

    if (action === 'exit') {
      if (student.has_approved_pass && student.pass_details) {
        message += `\n✓ Approved Pass Found\n`;
        message += `Purpose: ${student.pass_details.purpose}\n`;
        message += `Expected Return: ${student.pass_details.expected_in_date} ${student.pass_details.expected_in_time}`;
      } else {
        message += `\n⚠️ No approved pass found`;
      }
    }

    Alert.alert(
      `Confirm ${actionText}`,
      message,
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: resetScanner,
        },
        {
          text: action === 'exit' && !student.has_approved_pass ? 'Emergency Exit' : 'Confirm',
          style: action === 'exit' && !student.has_approved_pass ? 'destructive' : 'default',
          onPress: () => processGateAction(student),
        },
      ]
    );
  };

  const processGateAction = async (student: ScannedStudent) => {
    const payload = {
      student_uid: student.student_uid,
      action,
      timestamp: new Date().toISOString(),
      guard_name: user?.name,
      method: 'qr_scan',
      emergency: action === 'exit' && !student.has_approved_pass,
    };

    try {
      if (isOnline) {
        await apiService.post(`/gate/${action}`, payload);
        Alert.alert(
          'Success',
          `${action === 'exit' ? 'Exit' : 'Entry'} recorded successfully`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        // Queue for offline sync
        addToQueue({
          type: action === 'exit' ? 'GATE_EXIT' : 'GATE_ENTRY',
          endpoint: `/gate/${action}`,
          method: 'POST',
          data: payload,
        });
        
        Alert.alert(
          'Queued',
          `${action === 'exit' ? 'Exit' : 'Entry'} queued for sync when online`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }
    } catch (error) {
      // Failed online, queue for retry
      addToQueue({
        type: action === 'exit' ? 'GATE_EXIT' : 'GATE_ENTRY',
        endpoint: `/gate/${action}`,
        method: 'POST',
        data: payload,
      });
      
      Alert.alert(
        'Queued',
        'Failed to record immediately. Queued for sync.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    }
  };

  const resetScanner = () => {
    setScannedData(null);
    setIsProcessing(false);
    setTimeout(() => setIsScanning(true), 1000);
  };

  if (!hasPermission) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.permissionText}>
          Camera permission is required to scan QR codes
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={checkCameraPermission}>
          <Text style={styles.buttonText}>Request Permission</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={() => navigation.goBack()}>
          <Text style={[styles.buttonText, styles.secondaryButtonText]}>Cancel</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Initializing camera...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isScanning && !isProcessing}
        codeScanner={codeScanner}
      />

      {/* Overlay */}
      <View style={styles.overlay}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>✕ Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.topBarTitle}>
            Scan QR for {action === 'exit' ? 'Exit' : 'Entry'}
          </Text>
          <View style={styles.placeholder} />
        </View>

        {/* Scanning frame */}
        <View style={styles.scanAreaContainer}>
          <View style={styles.scanFrame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
        </View>

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          {isProcessing ? (
            <View style={styles.processingContainer}>
              <ActivityIndicator size="large" color="#fff" />
              <Text style={styles.instructionsText}>Processing...</Text>
            </View>
          ) : (
            <>
              <Text style={styles.instructionsTitle}>
                Position QR code within the frame
              </Text>
              <Text style={styles.instructionsText}>
                QR code will be scanned automatically
              </Text>
              
              {!isOnline && (
                <View style={styles.offlineIndicator}>
                  <Text style={styles.offlineText}>
                    📴 Offline mode - Actions will sync later
                  </Text>
                </View>
              )}
            </>
          )}
        </View>

        {/* Manual entry option */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={styles.manualButton}
            onPress={() => navigation.navigate('ManualEntry', { action })}>
            <Text style={styles.manualButtonText}>
              ✍️ Manual Entry
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  topBarTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 80,
  },
  scanAreaContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 280,
    height: 280,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#4CAF50',
    borderWidth: 4,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  instructionsContainer: {
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
  },
  instructionsTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  instructionsText: {
    color: '#ccc',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 4,
  },
  processingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  offlineIndicator: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#ff9800',
    borderRadius: 8,
  },
  offlineText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  bottomBar: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
  },
  manualButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  manualButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  permissionText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  button: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 12,
    minWidth: 200,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  secondaryButtonText: {
    color: '#666',
  },
});

export default QRScannerScreen;

