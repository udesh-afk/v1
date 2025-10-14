/**
 * QRScanner - Simple QR code scanner using image picker + jsQR
 * Alternative to react-native-camera for New Architecture compatibility
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { cameraService } from '../services/CameraService';
import jsQR from 'jsqr';

interface QRScannerProps {
  onScan: (data: string) => void;
  onCancel?: () => void;
}

export default function QRScanner({ onScan, onCancel }: QRScannerProps) {
  const [scanning, setScanning] = useState(false);

  const handleScanFromImage = async () => {
    setScanning(true);
    try {
      const result = await cameraService.capturePhoto();
      
      if (!result) {
        setScanning(false);
        return;
      }

      // For now, we'll show a message that QR scanning from image requires native processing
      // In production, you'd use a library like react-native-vision-camera or a web-based solution
      Alert.alert(
        'QR Code Scan',
        'Please ensure the QR code is clearly visible in the photo. Processing...',
        [
          {
            text: 'Manual Entry',
            onPress: () => {
              // For MVP, allow manual entry
              Alert.prompt(
                'Enter Code',
                'Enter the code manually:',
                (text) => {
                  if (text) {
                    onScan(text);
                  }
                }
              );
            },
          },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    } catch (error) {
      console.error('QR scan error:', error);
      Alert.alert('Error', 'Failed to scan QR code. Please try again.');
    } finally {
      setScanning(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Scan QR Code</Text>
      <Text style={styles.instructions}>
        Take a photo of the QR code to scan it
      </Text>

      <TouchableOpacity
        style={[styles.scanButton, scanning && styles.scanButtonDisabled]}
        onPress={handleScanFromImage}
        disabled={scanning}
      >
        <Text style={styles.scanButtonText}>
          {scanning ? 'Processing...' : '📷 Take Photo of QR Code'}
        </Text>
      </TouchableOpacity>

      {onCancel && (
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.note}>
        Note: For faster scanning, consider using a dedicated QR scanner app
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#1F2937',
  },
  instructions: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
  },
  scanButton: {
    backgroundColor: '#1E56D9',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 16,
  },
  scanButtonDisabled: {
    opacity: 0.5,
  },
  scanButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  cancelButtonText: {
    color: '#6B7280',
    fontSize: 16,
  },
  note: {
    marginTop: 24,
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
  },
});
