/**
 * QR Scanner Component
 * Reusable QR code scanner for Gate operations
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  AccessibilityInfo,
  ActivityIndicator,
} from 'react-native';
import QRCodeScanner, { Event as QRCodeEvent } from 'react-native-qrcode-scanner';
import { RNCamera } from 'react-native-camera';

interface QRScannerProps {
  visible: boolean;
  onScan: (data: string) => void;
  onClose: () => void;
  title?: string;
  instructions?: string;
  scanDelayMs?: number;
}

export const QRScanner: React.FC<QRScannerProps> = ({
  visible,
  onScan,
  onClose,
  title = 'Scan QR Code',
  instructions = 'Align the QR code within the frame',
  scanDelayMs = 1200,
}) => {
  const [scanned, setScanned] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    let timeout: NodeJS.Timeout | undefined;

    if (!visible) {
      setScanned(false);
      setTorchEnabled(false);
      setIsClosing(false);
    } else {
      AccessibilityInfo.announceForAccessibility('QR scanner opened. Align code within frame.');
    }

    return () => {
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [visible]);

  const handleScan = (event: QRCodeEvent) => {
    if (!event?.data || scanned || isClosing) {
      return;
    }

    setScanned(true);
    onScan(event.data);

    setTimeout(() => {
      setScanned(false);
    }, scanDelayMs);
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
      setIsClosing(false);
    }, 200);
  };

  const toggleTorch = () => {
    setTorchEnabled((prev) => !prev);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={handleClose}
      presentationStyle="fullScreen"
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerTextWrapper}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{instructions}</Text>
          </View>

          <TouchableOpacity
            onPress={handleClose}
            style={styles.closeButton}
            accessibilityRole="button"
            accessibilityLabel="Close QR scanner"
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        {isClosing ? (
          <View style={styles.closingOverlay}>
            <ActivityIndicator color="#FFFFFF" />
          </View>
        ) : (
          <QRCodeScanner
            onRead={handleScan}
            flashMode={torchEnabled ? RNCamera.Constants.FlashMode.torch : RNCamera.Constants.FlashMode.auto}
            topViewStyle={styles.topContent}
            bottomViewStyle={styles.bottomContent}
            topContent={
              <View style={styles.topContentInner}>
                <Text style={styles.instructions}>Hold steady for 1 second</Text>
              </View>
            }
            bottomContent={
              <View style={styles.bottomContentInner}>
                <TouchableOpacity
                  style={[styles.torchButton, torchEnabled && styles.torchButtonActive]}
                  onPress={toggleTorch}
                  accessibilityRole="button"
                  accessibilityLabel={torchEnabled ? 'Turn off flash' : 'Turn on flash'}
                >
                  <Text style={styles.torchButtonText}>{torchEnabled ? 'Flash Off' : 'Flash On'}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={handleClose}
                  accessibilityRole="button"
                  accessibilityLabel="Cancel scanning"
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            }
            cameraStyle={styles.camera}
            cameraProps={{
              captureAudio: false,
            }}
            fadeIn
            showMarker
            reactivate={false}
          />
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#1E56D9',
  },
  headerTextWrapper: {
    flex: 1,
    paddingRight: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 4,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  camera: {
    height: '100%',
  },
  topContent: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  topContentInner: {
    alignItems: 'center',
  },
  instructions: {
    fontSize: 15,
    color: '#FFFFFF',
  },
  bottomContent: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 20,
  },
  bottomContentInner: {
    width: '100%',
  },
  torchButton: {
    backgroundColor: '#374151',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  torchButtonActive: {
    backgroundColor: '#1E40AF',
  },
  torchButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#DC2626',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  closingOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
});

