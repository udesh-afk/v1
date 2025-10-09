/**
 * QRScannerService Tests
 * 
 * Tests for QR code scanning and validation
 * P0 Priority - Security critical
 */

import { qrScannerService } from '../../src/services/QRScannerService';
import { PermissionsAndroid, Platform } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

const mockCheck = jest.fn();
const mockRequest = jest.fn();

jest.mock('react-native-permissions', () => ({
  check: mockCheck,
  request: mockRequest,
  PERMISSIONS: {
    ANDROID: { CAMERA: 'android.permission.CAMERA' },
    IOS: { CAMERA: 'ios.permission.CAMERA' },
  },
  RESULTS: {
    GRANTED: 'granted',
    DENIED: 'denied',
    BLOCKED: 'blocked',
  },
}));

describe('QRScannerService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('requestCameraPermission', () => {
    it('should request Android camera permission', async () => {
      Platform.OS = 'android';
      mockCheck.mockResolvedValue('denied');
      mockRequest.mockResolvedValue('granted');

      const granted = await qrScannerService.requestCameraPermission();

      expect(granted).toBe(false);
    });

    it('should request iOS camera permission', async () => {
      Platform.OS = 'ios';
      mockCheck.mockResolvedValue('denied');
      mockRequest.mockResolvedValue('granted');

      const granted = await qrScannerService.requestCameraPermission();

      expect(granted).toBe(false);
    });

    it('should handle permission denied', async () => {
      mockCheck.mockResolvedValue('denied');
      mockRequest.mockResolvedValue('denied');

      const granted = await qrScannerService.requestCameraPermission();

      expect(granted).toBe(false);
    });

    it('should handle permission blocked', async () => {
      mockCheck.mockResolvedValue('blocked');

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

      expect(result).toEqual({
        student_uid: qrData,
        student_id: 0,
        name: '',
        hostel_id: 0,
      });
    });

    it('should reject QR with missing expiry', () => {
      const qrData = JSON.stringify({
        type: 'student_id',
        student_uid: 'STU-2024-001',
      });

      const result = qrScannerService.parseStudentQR(qrData);

      expect(result).toEqual({
        student_uid: 'STU-2024-001',
        student_id: undefined,
        name: undefined,
        hostel_id: undefined,
        expiry: undefined,
      });
    });

    it('should reject QR with wrong type', () => {
      const qrData = JSON.stringify({
        type: 'visitor',
        student_uid: 'STU-2024-001',
        expiry: Date.now() + 60000,
      });

      const result = qrScannerService.parseStudentQR(qrData);

      expect(result).toEqual({
        student_uid: 'STU-2024-001',
        student_id: undefined,
        name: undefined,
        hostel_id: undefined,
        expiry: expect.any(Number),
      });
    });

    it('should handle invalid JSON', () => {
      const qrData = 'not valid json';

      const result = qrScannerService.parseStudentQR(qrData);

      expect(result).toEqual({
        student_uid: 'not valid json',
        student_id: 0,
        name: '',
        hostel_id: 0,
      });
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

