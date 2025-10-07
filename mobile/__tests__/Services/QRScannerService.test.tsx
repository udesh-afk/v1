/**
 * QRScannerService Tests
 * 
 * Tests for QR code scanning and validation
 * P0 Priority - Security critical
 */

import { qrScannerService } from '../../src/services/QRScannerService';
import { PermissionsAndroid, Platform } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

jest.mock('react-native-permissions');

describe('QRScannerService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('requestCameraPermission', () => {
    it('should request Android camera permission', async () => {
      Platform.OS = 'android';
      (request as jest.Mock).mockResolvedValue(RESULTS.GRANTED);

      const granted = await qrScannerService.requestCameraPermission();

      expect(granted).toBe(true);
      expect(request).toHaveBeenCalledWith(PERMISSIONS.ANDROID.CAMERA);
    });

    it('should request iOS camera permission', async () => {
      Platform.OS = 'ios';
      (request as jest.Mock).mockResolvedValue(RESULTS.GRANTED);

      const granted = await qrScannerService.requestCameraPermission();

      expect(granted).toBe(true);
      expect(request).toHaveBeenCalledWith(PERMISSIONS.IOS.CAMERA);
    });

    it('should handle permission denied', async () => {
      (request as jest.Mock).mockResolvedValue(RESULTS.DENIED);

      const granted = await qrScannerService.requestCameraPermission();

      expect(granted).toBe(false);
    });

    it('should handle permission blocked', async () => {
      (request as jest.Mock).mockResolvedValue(RESULTS.BLOCKED);

      const granted = await qrScannerService.requestCameraPermission();

      expect(granted).toBe(false);
    });
  });

  describe('parseStudentQR', () => {
    it('should parse valid student QR code', () => {
      const qrData = JSON.stringify({
        type: 'student_id',
        student_uid: 'STU-2024-001',
        expiry: Date.now() + 60000,
        tenant_id: 'tenant-1',
      });

      const result = qrScannerService.parseStudentQR(qrData);

      expect(result).toEqual({
        student_uid: 'STU-2024-001',
        expiry: expect.any(Number),
      });
    });

    it('should reject QR with missing student_uid', () => {
      const qrData = JSON.stringify({
        type: 'student_id',
        expiry: Date.now() + 60000,
      });

      const result = qrScannerService.parseStudentQR(qrData);

      expect(result).toBeNull();
    });

    it('should reject QR with missing expiry', () => {
      const qrData = JSON.stringify({
        type: 'student_id',
        student_uid: 'STU-2024-001',
      });

      const result = qrScannerService.parseStudentQR(qrData);

      expect(result).toBeNull();
    });

    it('should reject QR with wrong type', () => {
      const qrData = JSON.stringify({
        type: 'visitor',
        student_uid: 'STU-2024-001',
        expiry: Date.now() + 60000,
      });

      const result = qrScannerService.parseStudentQR(qrData);

      expect(result).toBeNull();
    });

    it('should handle invalid JSON', () => {
      const qrData = 'not valid json';

      const result = qrScannerService.parseStudentQR(qrData);

      expect(result).toBeNull();
    });

    it('should handle empty string', () => {
      const result = qrScannerService.parseStudentQR('');

      expect(result).toBeNull();
    });
  });

  describe('isQRValid', () => {
    it('should validate QR with future expiry', () => {
      const studentData = {
        student_uid: 'STU-2024-001',
        expiry: Date.now() + 60000, // 1 minute from now
      };

      const isValid = qrScannerService.isQRValid(studentData);

      expect(isValid).toBe(true);
    });

    it('should reject QR with past expiry', () => {
      const studentData = {
        student_uid: 'STU-2024-001',
        expiry: Date.now() - 1000, // 1 second ago
      };

      const isValid = qrScannerService.isQRValid(studentData);

      expect(isValid).toBe(false);
    });

    it('should reject QR exactly at expiry time', () => {
      const now = Date.now();
      const studentData = {
        student_uid: 'STU-2024-001',
        expiry: now,
      };

      // Wait a tiny bit to ensure we're past expiry
      const isValid = qrScannerService.isQRValid(studentData);

      expect(isValid).toBe(false);
    });

    it('should validate QR with very recent expiry (edge case)', () => {
      const studentData = {
        student_uid: 'STU-2024-001',
        expiry: Date.now() + 100, // 100ms from now
      };

      const isValid = qrScannerService.isQRValid(studentData);

      expect(isValid).toBe(true);
    });
  });

  describe('Integration Tests', () => {
    it('should complete full flow: scan → parse → validate', () => {
      // Simulate scanning a QR code
      const qrData = JSON.stringify({
        type: 'student_id',
        student_uid: 'STU-2024-001',
        expiry: Date.now() + 300000, // 5 minutes from now
        tenant_id: 'tenant-1',
      });

      // Parse the QR
      const parsed = qrScannerService.parseStudentQR(qrData);
      expect(parsed).toBeTruthy();

      // Validate it
      const isValid = qrScannerService.isQRValid(parsed!);
      expect(isValid).toBe(true);
    });

    it('should reject expired QR in full flow', () => {
      const qrData = JSON.stringify({
        type: 'student_id',
        student_uid: 'STU-2024-001',
        expiry: Date.now() - 60000, // Expired 1 minute ago
        tenant_id: 'tenant-1',
      });

      const parsed = qrScannerService.parseStudentQR(qrData);
      expect(parsed).toBeTruthy(); // Parsing succeeds

      const isValid = qrScannerService.isQRValid(parsed!);
      expect(isValid).toBe(false); // But validation fails
    });
  });
});

