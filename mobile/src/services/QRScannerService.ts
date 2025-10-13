/**
 * QR Scanner Service
 * Handles QR code scanning for Gate operations
 */

import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { Platform } from 'react-native';

export interface QRScanResult {
  data: string;
  type?: string;
  rawData?: string;
}

export interface StudentQRData {
  student_uid: string;
  student_id: string | number;
  name?: string;
  hostel_id?: string | number;
  hostel_name?: string;
  expiry?: string;
  generated_at?: string;
  session?: string;
}

class QRScannerService {
  /**
   * Request camera permission
   */
  async requestCameraPermission(): Promise<boolean> {
    try {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.CAMERA,
        android: PERMISSIONS.ANDROID.CAMERA,
      });

      if (!permission) {
        return false;
      }

      const result = await check(permission);

      if (result === RESULTS.GRANTED) {
        return true;
      }

      if (result === RESULTS.DENIED) {
        const requestResult = await request(permission);
        return requestResult === RESULTS.GRANTED;
      }

      return false;
    } catch (error) {
      console.error('[QRScanner] Permission request failed:', error);
      return false;
    }
  }

  /**
   * Parse student QR code data
   */
  parseStudentQR(qrData: string): StudentQRData | null {
    try {
      // Expected format: JSON string or encoded data
      const data = JSON.parse(qrData);

      if (!data.student_uid) {
        throw new Error('Invalid QR code: missing student_uid');
      }

      return {
        student_uid: data.student_uid,
        student_id: data.student_id,
        name: data.name,
        hostel_id: data.hostel_id,
        hostel_name: data.hostel_name,
        expiry: data.expiry,
        generated_at: data.generated_at,
        session: data.session,
      };
    } catch (error) {
      // Try simple format: STUDENT_UID only
      if (typeof qrData === 'string' && qrData.length > 0) {
        return {
          student_uid: qrData,
          student_id: '',
        };
      }

      console.error('[QRScanner] Failed to parse QR data:', error);
      return null;
    }
  }

  /**
   * Validate QR code expiry
   */
  isQRValid(data: StudentQRData): boolean {
    if (data.expiry) {
      const expiryDate = new Date(data.expiry);
      const now = new Date();

      if (expiryDate <= now) {
        return false;
      }
    }

    if (data.generated_at) {
      const generatedAt = new Date(data.generated_at);
      const now = new Date();
      const hoursDiff = (now.getTime() - generatedAt.getTime()) / (1000 * 60 * 60);

      if (hoursDiff > 24) {
        return false;
      }
    }

    return true;
  }

  /**
   * Generate QR code data for out-pass
   */
  generateOutPassQR(outpassId: number, studentUid: string): string {
    const data = {
      type: 'outpass',
      outpass_id: outpassId,
      student_uid: studentUid,
      generated_at: new Date().toISOString(),
      expiry: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
    };

    return JSON.stringify(data);
  }
}

export const qrScannerService = new QRScannerService();

