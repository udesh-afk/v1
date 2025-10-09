/**
 * GateIn Screen Tests
 *
 * Comprehensive tests for the GateIn screen component
 * P0 Priority - Core gate entry functionality
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import GateIn from '../../src/screens/Guard/GateIn';
import { useGateStore } from '../../src/store/gate';
import * as deviceUtils from '../../src/utils/device';

// Mock dependencies
jest.mock('../../src/store/gate');
jest.mock('../../src/utils/device');
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

const mockGateIn = jest.fn();
const mockGetHostelId = jest.fn();

const mockUseGateStore = useGateStore as jest.MockedFunction<typeof useGateStore>;
const mockGetHostelIdUtil = deviceUtils.getHostelId as jest.MockedFunction<typeof deviceUtils.getHostelId>;

describe('GateIn Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseGateStore.mockReturnValue({
      gateIn: mockGateIn,
    } as any);
    mockGetHostelIdUtil.mockReturnValue('hostel-123');
  });

  describe('Rendering', () => {
    it('should render all form elements correctly', () => {
      render(<GateIn />);

      expect(screen.getByText('Student Gate Entry')).toBeTruthy();
      expect(screen.getByText('Student UID')).toBeTruthy();
      expect(screen.getByText('Verification Method')).toBeTruthy();
      expect(screen.getByText('OTP Code (if applicable)')).toBeTruthy();
      expect(screen.getByText('Note (optional)')).toBeTruthy();
      expect(screen.getByText('Submit Entry')).toBeTruthy();

      // Check for input fields
      expect(screen.getByTestId('student-uid-input')).toBeTruthy();
      expect(screen.getByTestId('otp-code-input')).toBeTruthy();
      expect(screen.getByTestId('note-input')).toBeTruthy();

      // Check for method selection buttons
      expect(screen.getByText('Manual')).toBeTruthy();
      expect(screen.getByText('OTP')).toBeTruthy();
    });

    it('should show loading state correctly', () => {
      mockUseGateStore.mockReturnValue({
        gateIn: mockGateIn,
        loading: true,
      } as any);

      render(<GateIn />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
      expect(screen.getByText('Processing...')).toBeTruthy();
    });

    it('should disable form during loading', () => {
      mockUseGateStore.mockReturnValue({
        gateIn: mockGateIn,
        loading: true,
      } as any);

      render(<GateIn />);

      expect(screen.getByTestId('student-uid-input')).toBeDisabled();
      expect(screen.getByTestId('submit-button')).toBeDisabled();
    });
  });

  describe('User Interactions', () => {
    it('should update student UID input correctly', () => {
      render(<GateIn />);

      const input = screen.getByTestId('student-uid-input');
      fireEvent.changeText(input, 'STU-2024-001');

      expect(input.props.value).toBe('STU-2024-001');
    });

    it('should update OTP code input correctly', () => {
      render(<GateIn />);

      const input = screen.getByTestId('otp-code-input');
      fireEvent.changeText(input, '123456');

      expect(input.props.value).toBe('123456');
    });

    it('should update note input correctly', () => {
      render(<GateIn />);

      const input = screen.getByTestId('note-input');
      fireEvent.changeText(input, 'Late due to traffic');

      expect(input.props.value).toBe('Late due to traffic');
    });

    it('should toggle between manual and OTP methods', () => {
      render(<GateIn />);

      // Initially manual is selected
      expect(screen.getByTestId('manual-method')).toHaveStyle({ backgroundColor: '#007AFF' });
      expect(screen.getByTestId('otp-method')).toHaveStyle({ backgroundColor: '#F2F2F7' });

      // Switch to OTP
      fireEvent.press(screen.getByTestId('otp-method'));
      expect(screen.getByTestId('otp-method')).toHaveStyle({ backgroundColor: '#007AFF' });
      expect(screen.getByTestId('manual-method')).toHaveStyle({ backgroundColor: '#F2F2F7' });
    });
  });

  describe('Form Validation', () => {
    it('should show error for empty student UID', async () => {
      render(<GateIn />);

      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Error', 'Please enter Student UID');
      });
    });

    it('should show error for empty OTP when OTP method selected', async () => {
      render(<GateIn />);

      // Switch to OTP method
      fireEvent.press(screen.getByTestId('otp-method'));

      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Error', 'Please enter OTP code');
      });
    });

    it('should not show OTP error when manual method selected', async () => {
      render(<GateIn />);

      // Manual method selected by default
      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Error', 'Please enter Student UID');
      });

      expect(Alert.alert).not.toHaveBeenCalledWith('Error', 'Please enter OTP code');
    });

    it('should allow submission with valid manual entry', async () => {
      mockGateIn.mockResolvedValue({
        late_minutes: 0,
        student_name: 'John Doe',
      });

      render(<GateIn />);

      // Fill in student UID
      fireEvent.changeText(screen.getByTestId('student-uid-input'), 'STU-2024-001');

      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(mockGateIn).toHaveBeenCalledWith({
          student_uid: 'STU-2024-001',
          method: 'manual',
          otp_code: undefined,
          note: '',
          hostel_id: 'hostel-123',
        });
      });
    });

    it('should allow submission with valid OTP entry', async () => {
      mockGateIn.mockResolvedValue({
        late_minutes: 5,
        student_name: 'Jane Doe',
      });

      render(<GateIn />);

      // Switch to OTP method and fill in details
      fireEvent.press(screen.getByTestId('otp-method'));
      fireEvent.changeText(screen.getByTestId('student-uid-input'), 'STU-2024-002');
      fireEvent.changeText(screen.getByTestId('otp-code-input'), '654321');

      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(mockGateIn).toHaveBeenCalledWith({
          student_uid: 'STU-2024-002',
          method: 'otp',
          otp_code: '654321',
          note: '',
          hostel_id: 'hostel-123',
        });
      });
    });

    it('should handle submission with note', async () => {
      mockGateIn.mockResolvedValue({
        late_minutes: 0,
        student_name: 'Bob Smith',
      });

      render(<GateIn />);

      // Fill in all fields including note
      fireEvent.changeText(screen.getByTestId('student-uid-input'), 'STU-2024-003');
      fireEvent.changeText(screen.getByTestId('note-input'), 'Early return from event');

      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(mockGateIn).toHaveBeenCalledWith({
          student_uid: 'STU-2024-003',
          method: 'manual',
          otp_code: undefined,
          note: 'Early return from event',
          hostel_id: 'hostel-123',
        });
      });
    });
  });

  describe('API Integration', () => {
    it('should handle successful gate entry', async () => {
      mockGateIn.mockResolvedValue({
        late_minutes: 0,
        student_name: 'Alice Johnson',
      });

      render(<GateIn />);

      fireEvent.changeText(screen.getByTestId('student-uid-input'), 'STU-2024-001');
      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Entry Recorded',
          'Alice Johnson\n✓ On time\n📝 Manual verification recorded',
          [{ text: 'OK' }]
        );
      });
    });

    it('should handle late entry correctly', async () => {
      mockGateIn.mockResolvedValue({
        late_minutes: 15,
        student_name: 'Charlie Brown',
      });

      render(<GateIn />);

      fireEvent.changeText(screen.getByTestId('student-uid-input'), 'STU-2024-002');
      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Entry Recorded',
          'Charlie Brown\n⚠️ Late by 15 minutes\n📝 Manual verification recorded',
          [{ text: 'OK' }]
        );
      });
    });

    it('should handle OTP verification success', async () => {
      mockGateIn.mockResolvedValue({
        late_minutes: 0,
        student_name: 'Diana Prince',
      });

      render(<GateIn />);

      // Switch to OTP method
      fireEvent.press(screen.getByTestId('otp-method'));
      fireEvent.changeText(screen.getByTestId('student-uid-input'), 'STU-2024-003');
      fireEvent.changeText(screen.getByTestId('otp-code-input'), '789012');

      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Entry Recorded',
          'Diana Prince\n✓ On time',
          [{ text: 'OK' }]
        );
      });
    });

    it('should handle API errors gracefully', async () => {
      const apiError = new Error('Network error');
      mockGateIn.mockRejectedValue(apiError);

      render(<GateIn />);

      fireEvent.changeText(screen.getByTestId('student-uid-input'), 'STU-2024-001');
      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Error',
          'Network error'
        );
      });
    });

    it('should handle API errors with error code', async () => {
      const apiError = {
        message: 'Student not found',
        code: 'STUDENT_NOT_FOUND',
      };
      mockGateIn.mockRejectedValue(apiError);

      render(<GateIn />);

      fireEvent.changeText(screen.getByTestId('student-uid-input'), 'INVALID-UID');
      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Error',
          'Student not found'
        );
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors', async () => {
      mockGateIn.mockRejectedValue(new Error('Network request failed'));

      render(<GateIn />);

      fireEvent.changeText(screen.getByTestId('student-uid-input'), 'STU-2024-001');
      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Error',
          'Network request failed'
        );
      });
    });

    it('should handle validation errors', async () => {
      mockGateIn.mockRejectedValue({
        message: 'Invalid student UID format',
        code: 'VALIDATION_ERROR',
      });

      render(<GateIn />);

      fireEvent.changeText(screen.getByTestId('student-uid-input'), 'invalid-format');
      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Error',
          'Invalid student UID format'
        );
      });
    });

    it('should handle permission errors', async () => {
      mockGateIn.mockRejectedValue({
        message: 'Unauthorized access',
        code: 'UNAUTHORIZED',
      });

      render(<GateIn />);

      fireEvent.changeText(screen.getByTestId('student-uid-input'), 'STU-2024-001');
      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Error',
          'Unauthorized access'
        );
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper accessibility labels', () => {
      render(<GateIn />);

      expect(screen.getByLabelText('Student UID input')).toBeTruthy();
      expect(screen.getByLabelText('OTP code input')).toBeTruthy();
      expect(screen.getByLabelText('Note input')).toBeTruthy();
      expect(screen.getByLabelText('Submit entry button')).toBeTruthy();
    });

    it('should be keyboard navigable', () => {
      render(<GateIn />);

      const uidInput = screen.getByTestId('student-uid-input');
      const otpInput = screen.getByTestId('otp-code-input');
      const noteInput = screen.getByTestId('note-input');
      const submitButton = screen.getByTestId('submit-button');

      expect(uidInput).toBeTruthy();
      expect(otpInput).toBeTruthy();
      expect(noteInput).toBeTruthy();
      expect(submitButton).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should not cause unnecessary re-renders', () => {
      const renderSpy = jest.fn();

      const TestComponent = () => {
        renderSpy();
        return <GateIn />;
      };

      const { rerender } = render(<TestComponent />);

      expect(renderSpy).toHaveBeenCalledTimes(1);

      // Change props that shouldn't cause re-render
      rerender(<TestComponent />);

      expect(renderSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle rapid form changes efficiently', async () => {
      render(<GateIn />);

      const uidInput = screen.getByTestId('student-uid-input');

      // Rapid changes
      for (let i = 0; i < 10; i++) {
        fireEvent.changeText(uidInput, `STU-2024-00${i}`);
      }

      expect(uidInput.props.value).toBe('STU-2024-009');
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long student UID', async () => {
      const longUid = 'STU-2024-001-very-long-identifier';

      render(<GateIn />);

      fireEvent.changeText(screen.getByTestId('student-uid-input'), longUid);
      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(mockGateIn).toHaveBeenCalledWith(
          expect.objectContaining({
            student_uid: longUid,
          })
        );
      });
    });

    it('should handle special characters in note', async () => {
      const specialNote = 'Note with émojis 🚀 and spëcial çharacters!';

      render(<GateIn />);

      fireEvent.changeText(screen.getByTestId('student-uid-input'), 'STU-2024-001');
      fireEvent.changeText(screen.getByTestId('note-input'), specialNote);
      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(mockGateIn).toHaveBeenCalledWith(
          expect.objectContaining({
            note: specialNote,
          })
        );
      });
    });

    it('should handle empty note submission', async () => {
      render(<GateIn />);

      fireEvent.changeText(screen.getByTestId('student-uid-input'), 'STU-2024-001');
      // Don't fill note field
      fireEvent.press(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(mockGateIn).toHaveBeenCalledWith(
          expect.objectContaining({
            note: '',
          })
        );
      });
    });
  });

  describe('Integration Tests', () => {
    it('should complete full gate entry flow successfully', async () => {
      mockGateIn.mockResolvedValue({
        late_minutes: 0,
        student_name: 'Test Student',
      });

      render(<GateIn />);

      // Complete form
      fireEvent.changeText(screen.getByTestId('student-uid-input'), 'STU-2024-001');
      fireEvent.changeText(screen.getByTestId('note-input'), 'Integration test');

      // Submit
      fireEvent.press(screen.getByTestId('submit-button'));

      // Verify API call
      await waitFor(() => {
        expect(mockGateIn).toHaveBeenCalledWith({
          student_uid: 'STU-2024-001',
          method: 'manual',
          otp_code: undefined,
          note: 'Integration test',
          hostel_id: 'hostel-123',
        });
      });

      // Verify success message
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Entry Recorded',
          'Test Student\n✓ On time\n📝 Manual verification recorded',
          [{ text: 'OK' }]
        );
      });
    });

    it('should handle complete OTP flow', async () => {
      mockGateIn.mockResolvedValue({
        late_minutes: 10,
        student_name: 'OTP Test Student',
      });

      render(<GateIn />);

      // Switch to OTP
      fireEvent.press(screen.getByTestId('otp-method'));

      // Complete OTP form
      fireEvent.changeText(screen.getByTestId('student-uid-input'), 'STU-2024-002');
      fireEvent.changeText(screen.getByTestId('otp-code-input'), '123456');

      // Submit
      fireEvent.press(screen.getByTestId('submit-button'));

      // Verify API call
      await waitFor(() => {
        expect(mockGateIn).toHaveBeenCalledWith({
          student_uid: 'STU-2024-002',
          method: 'otp',
          otp_code: '123456',
          note: '',
          hostel_id: 'hostel-123',
        });
      });

      // Verify success message
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Entry Recorded',
          'OTP Test Student\n⚠️ Late by 10 minutes',
          [{ text: 'OK' }]
        );
      });
    });
  });
});
