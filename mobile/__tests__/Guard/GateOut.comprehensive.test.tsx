/**
 * COMPREHENSIVE TEST SUITE: GateOut Screen (Guard App)
 * 
 * Critical P0 Module: Gate operations are security-critical
 * Tests cover: QR scanning, OTP verification, manual entry, offline queue
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import GateOut from '../../src/screens/Guard/GateOut';
import { useGateStore } from '../../src/store/gate';
import { qrScannerService } from '../../src/services/QRScannerService';
import * as GateAPI from '../../src/api/gate';
import NetInfo from '@react-native-community/netinfo';

// Mock dependencies
jest.mock('../../src/api/gate');
jest.mock('../../src/store/gate');
jest.mock('../../src/services/QRScannerService');
jest.mock('@react-native-community/netinfo');
jest.spyOn(Alert, 'alert');

const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
};

const mockedGateAPI = GateAPI as jest.Mocked<typeof GateAPI>;

describe('GateOut Screen - Comprehensive Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    (useGateStore as unknown as jest.Mock).mockReturnValue({
      loading: false,
      error: null,
      submitGateOut: jest.fn(),
      clearError: jest.fn(),
    });

    (NetInfo.fetch as jest.Mock).mockResolvedValue({
      isConnected: true,
      isInternetReachable: true,
    });
  });

  // ========================================
  // 1. RENDERING TESTS
  // ========================================
  
  describe('Rendering', () => {
    it('should render all form elements', () => {
      render(<GateOut navigation={mockNavigation as any} />);
      
      expect(screen.getByPlaceholderText(/student UID/i)).toBeTruthy();
      expect(screen.getByText(/manual/i)).toBeTruthy();
      expect(screen.getByText(/OTP/i)).toBeTruthy();
      expect(screen.getByText(/record out/i)).toBeTruthy();
    });

    it('should render QR scan button', () => {
      render(<GateOut navigation={mockNavigation as any} />);
      
      const scanButton = screen.getByText(/scan qr/i);
      expect(scanButton).toBeTruthy();
    });
  });

  // ========================================
  // 2. MANUAL ENTRY TESTS
  // ========================================
  
  describe('Manual Entry', () => {
    it('should allow entering student UID manually', () => {
      render(<GateOut navigation={mockNavigation as any} />);
      
      const uidInput = screen.getByPlaceholderText(/student UID/i);
      fireEvent.changeText(uidInput, 'STU-2024-001');
      
      expect(uidInput.props.value).toBe('STU-2024-001');
    });

    it('should submit gate-out with manual method', async () => {
      mockedGateAPI.postGateOut.mockResolvedValue({
        id: 1,
        verified: true,
        outpass_id: 100,
        student_uid: 'STU-2024-001',
      });

      render(<GateOut navigation={mockNavigation as any} />);
      
      const uidInput = screen.getByPlaceholderText(/student UID/i);
      fireEvent.changeText(uidInput, 'STU-2024-001');
      
      const submitButton = screen.getByText(/record out/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(mockedGateAPI.postGateOut).toHaveBeenCalledWith(
          expect.objectContaining({
            student_uid: 'STU-2024-001',
            method: 'manual',
          })
        );
      });
    });

    it('should show error for empty student UID', async () => {
      render(<GateOut navigation={mockNavigation as any} />);
      
      const submitButton = screen.getByText(/record out/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.stringMatching(/error|required/i),
          expect.stringMatching(/student UID/i)
        );
      });
    });
  });

  // ========================================
  // 3. QR CODE SCANNING TESTS
  // ========================================
  
  describe('QR Code Scanning', () => {
    it('should request camera permission before opening scanner', async () => {
      (qrScannerService.requestCameraPermission as jest.Mock).mockResolvedValue(true);
      
      render(<GateOut navigation={mockNavigation as any} />);
      
      const scanButton = screen.getByText(/scan qr/i);
      fireEvent.press(scanButton);
      
      await waitFor(() => {
        expect(qrScannerService.requestCameraPermission).toHaveBeenCalled();
      });
    });

    it('should parse and validate scanned QR code', async () => {
      (qrScannerService.requestCameraPermission as jest.Mock).mockResolvedValue(true);
      (qrScannerService.parseStudentQR as jest.Mock).mockReturnValue({
        student_uid: 'STU-2024-001',
        expiry: Date.now() + 60000,
      });
      (qrScannerService.isQRValid as jest.Mock).mockReturnValue(true);
      
      render(<GateOut navigation={mockNavigation as any} />);
      
      const scanButton = screen.getByText(/scan qr/i);
      fireEvent.press(scanButton);
      
      // Simulate QR scan
      const qrData = JSON.stringify({
        type: 'student_id',
        student_uid: 'STU-2024-001',
        expiry: Date.now() + 60000,
      });
      
      await waitFor(() => {
        expect(qrScannerService.parseStudentQR).toHaveBeenCalledWith(qrData);
      });
    });

    it('should reject expired QR code', async () => {
      (qrScannerService.requestCameraPermission as jest.Mock).mockResolvedValue(true);
      (qrScannerService.parseStudentQR as jest.Mock).mockReturnValue({
        student_uid: 'STU-2024-001',
        expiry: Date.now() - 1000, // Expired
      });
      (qrScannerService.isQRValid as jest.Mock).mockReturnValue(false);
      
      render(<GateOut navigation={mockNavigation as any} />);
      
      const scanButton = screen.getByText(/scan qr/i);
      fireEvent.press(scanButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.any(String),
          expect.stringMatching(/expired/i)
        );
      });
    });

    it('should handle camera permission denied', async () => {
      (qrScannerService.requestCameraPermission as jest.Mock).mockResolvedValue(false);
      
      render(<GateOut navigation={mockNavigation as any} />);
      
      const scanButton = screen.getByText(/scan qr/i);
      fireEvent.press(scanButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.any(String),
          expect.stringMatching(/permission/i)
        );
      });
    });
  });

  // ========================================
  // 4. OTP VERIFICATION TESTS
  // ========================================
  
  describe('OTP Verification', () => {
    it('should show OTP input when OTP method selected', () => {
      render(<GateOut navigation={mockNavigation as any} />);
      
      const otpButton = screen.getByText(/^OTP$/i);
      fireEvent.press(otpButton);
      
      expect(screen.getByPlaceholderText(/6-digit OTP/i)).toBeTruthy();
    });

    it('should submit with OTP method', async () => {
      mockedGateAPI.postGateOut.mockResolvedValue({
        id: 1,
        verified: true,
        outpass_id: 100,
      });

      render(<GateOut navigation={mockNavigation as any} />);
      
      // Switch to OTP method
      const otpButton = screen.getByText(/^OTP$/i);
      fireEvent.press(otpButton);
      
      // Enter UID and OTP
      const uidInput = screen.getByPlaceholderText(/student UID/i);
      fireEvent.changeText(uidInput, 'STU-2024-001');
      
      const otpInput = screen.getByPlaceholderText(/6-digit OTP/i);
      fireEvent.changeText(otpInput, '123456');
      
      const submitButton = screen.getByText(/record out/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(mockedGateAPI.postGateOut).toHaveBeenCalledWith(
          expect.objectContaining({
            student_uid: 'STU-2024-001',
            method: 'otp',
            otp: '123456',
          })
        );
      });
    });

    it('should validate OTP format (6 digits)', async () => {
      render(<GateOut navigation={mockNavigation as any} />);
      
      const otpButton = screen.getByText(/^OTP$/i);
      fireEvent.press(otpButton);
      
      const uidInput = screen.getByPlaceholderText(/student UID/i);
      fireEvent.changeText(uidInput, 'STU-2024-001');
      
      const otpInput = screen.getByPlaceholderText(/6-digit OTP/i);
      fireEvent.changeText(otpInput, '123'); // Too short
      
      const submitButton = screen.getByText(/record out/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.any(String),
          expect.stringMatching(/6.*digit/i)
        );
      });
    });
  });

  // ========================================
  // 5. ERROR HANDLING TESTS
  // ========================================
  
  describe('Error Handling', () => {
    it('should handle 422 E_OUTPASS_REQUIRED error', async () => {
      mockedGateAPI.postGateOut.mockRejectedValue({
        response: {
          status: 422,
          data: {
            code: 'E_OUTPASS_REQUIRED',
            message: 'No approved out-pass found',
          },
        },
      });

      render(<GateOut navigation={mockNavigation as any} />);
      
      const uidInput = screen.getByPlaceholderText(/student UID/i);
      fireEvent.changeText(uidInput, 'STU-2024-001');
      
      const submitButton = screen.getByText(/record out/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.any(String),
          expect.stringMatching(/no.*out-pass/i)
        );
      });
    });

    it('should handle network errors', async () => {
      mockedGateAPI.postGateOut.mockRejectedValue({
        message: 'Network request failed',
      });

      render(<GateOut navigation={mockNavigation as any} />);
      
      const uidInput = screen.getByPlaceholderText(/student UID/i);
      fireEvent.changeText(uidInput, 'STU-2024-001');
      
      const submitButton = screen.getByText(/record out/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.any(String),
          expect.stringMatching(/network|connection/i)
        );
      });
    });

    it('should handle student not found error', async () => {
      mockedGateAPI.postGateOut.mockRejectedValue({
        response: {
          status: 404,
          data: {
            message: 'Student not found',
          },
        },
      });

      render(<GateOut navigation={mockNavigation as any} />);
      
      const uidInput = screen.getByPlaceholderText(/student UID/i);
      fireEvent.changeText(uidInput, 'STU-9999-999');
      
      const submitButton = screen.getByText(/record out/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.any(String),
          expect.stringMatching(/not found/i)
        );
      });
    });
  });

  // ========================================
  // 6. OFFLINE BEHAVIOR TESTS
  // ========================================
  
  describe('Offline Behavior', () => {
    it('should detect offline state', async () => {
      (NetInfo.fetch as jest.Mock).mockResolvedValue({
        isConnected: false,
        isInternetReachable: false,
      });

      render(<GateOut navigation={mockNavigation as any} />);
      
      // Should show offline indicator
      await waitFor(() => {
        expect(screen.getByText(/offline/i)).toBeTruthy();
      });
    });

    it('should queue gate-out when offline', async () => {
      (NetInfo.fetch as jest.Mock).mockResolvedValue({
        isConnected: false,
      });

      const mockSubmit = jest.fn();
      (useGateStore as unknown as jest.Mock).mockReturnValue({
        loading: false,
        error: null,
        submitGateOut: mockSubmit,
        clearError: jest.fn(),
      });

      render(<GateOut navigation={mockNavigation as any} />);
      
      const uidInput = screen.getByPlaceholderText(/student UID/i);
      fireEvent.changeText(uidInput, 'STU-2024-001');
      
      const submitButton = screen.getByText(/record out/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(mockSubmit).toHaveBeenCalled();
        // Should queue for later sync
      });
    });
  });

  // ========================================
  // 7. LOADING STATE TESTS
  // ========================================
  
  describe('Loading States', () => {
    it('should show loading indicator during submission', async () => {
      (useGateStore as unknown as jest.Mock).mockReturnValue({
        loading: true,
        error: null,
        submitGateOut: jest.fn(),
        clearError: jest.fn(),
      });

      render(<GateOut navigation={mockNavigation as any} />);
      
      expect(screen.UNSAFE_getAllByType('ActivityIndicator' as any)).toBeTruthy();
    });

    it('should disable submit button during loading', async () => {
      (useGateStore as unknown as jest.Mock).mockReturnValue({
        loading: true,
        error: null,
        submitGateOut: jest.fn(),
        clearError: jest.fn(),
      });

      render(<GateOut navigation={mockNavigation as any} />);
      
      const submitButton = screen.getByText(/record out/i);
      expect(submitButton.props.accessibilityState?.disabled).toBeTruthy();
    });
  });

  // ========================================
  // 8. SUCCESS FEEDBACK TESTS
  // ========================================
  
  describe('Success Feedback', () => {
    it('should show success message after gate-out', async () => {
      mockedGateAPI.postGateOut.mockResolvedValue({
        id: 1,
        verified: true,
        outpass_id: 100,
        student_uid: 'STU-2024-001',
      });

      render(<GateOut navigation={mockNavigation as any} />);
      
      const uidInput = screen.getByPlaceholderText(/student UID/i);
      fireEvent.changeText(uidInput, 'STU-2024-001');
      
      const submitButton = screen.getByText(/record out/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.stringMatching(/success/i),
          expect.stringContaining('STU-2024-001')
        );
      });
    });

    it('should clear form after successful submission', async () => {
      mockedGateAPI.postGateOut.mockResolvedValue({
        id: 1,
        verified: true,
      });

      render(<GateOut navigation={mockNavigation as any} />);
      
      const uidInput = screen.getByPlaceholderText(/student UID/i);
      fireEvent.changeText(uidInput, 'STU-2024-001');
      
      const submitButton = screen.getByText(/record out/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(uidInput.props.value).toBe('');
      });
    });
  });

  // ========================================
  // 9. SECURITY TESTS
  // ========================================
  
  describe('Security', () => {
    it('should include hostel_id in gate-out request', async () => {
      mockedGateAPI.postGateOut.mockResolvedValue({
        id: 1,
        verified: true,
      });

      render(<GateOut navigation={mockNavigation as any} />);
      
      const uidInput = screen.getByPlaceholderText(/student UID/i);
      fireEvent.changeText(uidInput, 'STU-2024-001');
      
      const submitButton = screen.getByText(/record out/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(mockedGateAPI.postGateOut).toHaveBeenCalledWith(
          expect.objectContaining({
            hostel_id: expect.any(Number),
          })
        );
      });
    });

    it('should sanitize student UID input', () => {
      render(<GateOut navigation={mockNavigation as any} />);
      
      const uidInput = screen.getByPlaceholderText(/student UID/i);
      fireEvent.changeText(uidInput, 'STU-001<script>alert("xss")</script>');
      
      // Should strip HTML tags
      expect(uidInput.props.value).not.toContain('<script>');
    });
  });

  // ========================================
  // 10. TENANT ISOLATION TESTS
  // ========================================
  
  describe('Tenant Isolation', () => {
    it('should only accept QR codes from same tenant', async () => {
      (qrScannerService.parseStudentQR as jest.Mock).mockReturnValue(null); // Rejected due to tenant mismatch
      
      render(<GateOut navigation={mockNavigation as any} />);
      
      const scanButton = screen.getByText(/scan qr/i);
      fireEvent.press(scanButton);
      
      const qrData = JSON.stringify({
        type: 'student_id',
        student_uid: 'STU-2024-001',
        tenant_id: 'different-tenant',
        expiry: Date.now() + 60000,
      });
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.any(String),
          expect.stringMatching(/not authorized|invalid/i)
        );
      });
    });
  });
});

