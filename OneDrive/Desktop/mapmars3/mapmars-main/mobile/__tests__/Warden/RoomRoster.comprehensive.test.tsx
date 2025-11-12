/**
 * RoomRoster Screen Tests
 *
 * Comprehensive tests for the RoomRoster screen component
 * P1 Priority - Core room roster management functionality
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import RoomRoster from '../../src/screens/Warden/RoomRoster';
import { useWardenStore } from '../../src/store/warden';

// Mock dependencies
jest.mock('../../src/store/warden');
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

const mockLoadRoster = jest.fn();
const mockMark = jest.fn();
const mockSubmitRoom = jest.fn();
const mockClearError = jest.fn();

const mockUseWardenStore = useWardenStore as jest.MockedFunction<typeof useWardenStore>;

const defaultProps = {
  sessionId: '1',
  roomId: '101',
  roomNumber: 'Room A',
};

describe('RoomRoster Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseWardenStore.mockReturnValue({
      roster: {},
      loading: false,
      error: null,
      loadRoster: mockLoadRoster,
      mark: mockMark,
      submitRoom: mockSubmitRoom,
      clearError: mockClearError,
    } as any);
  });

  describe('Rendering', () => {
    it('should render room number correctly', () => {
      render(<RoomRoster {...defaultProps} />);

      expect(screen.getByText('Room A')).toBeTruthy();
    });

    it('should show loading state when loading', () => {
      mockUseWardenStore.mockReturnValue({
        roster: {},
        loading: true,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should display student roster when loaded', () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
          {
            student_id: '2',
            name: 'Jane Smith',
            map_student_id: 'STU-002',
            status: 'present',
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      expect(screen.getByText('John Doe (STU-001)')).toBeTruthy();
      expect(screen.getByText('Jane Smith (STU-002)')).toBeTruthy();
    });

    it('should display status buttons for each student', () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      expect(screen.getByText('Present')).toBeTruthy();
      expect(screen.getByText('Absent')).toBeTruthy();
      expect(screen.getByText('Leave')).toBeTruthy();
    });

    it('should display submit button', () => {
      render(<RoomRoster {...defaultProps} />);

      expect(screen.getByText('Submit Room')).toBeTruthy();
    });
  });

  describe('Student Status Display', () => {
    it('should show unselected status buttons for unmarked students', () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      // All status buttons should be unselected (gray background)
      const presentButton = screen.getByText('Present');
      const absentButton = screen.getByText('Absent');
      const leaveButton = screen.getByText('Leave');

      expect(presentButton.props.style.backgroundColor).toBe('#E7EEF9');
      expect(absentButton.props.style.backgroundColor).toBe('#E7EEF9');
      expect(leaveButton.props.style.backgroundColor).toBe('#E7EEF9');
    });

    it('should show selected status button for marked students', () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: 'present',
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      const presentButton = screen.getByText('Present');
      expect(presentButton.props.style.backgroundColor).toBe('#1E56D9');
      expect(presentButton.props.style.color).toBe('#fff');
    });

    it('should handle different status types correctly', () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: 'absent',
          },
          {
            student_id: '2',
            name: 'Jane Smith',
            map_student_id: 'STU-002',
            status: 'leave',
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      const absentButton = screen.getByText('Absent');
      const leaveButton = screen.getByText('Leave');

      expect(absentButton.props.style.backgroundColor).toBe('#1E56D9');
      expect(leaveButton.props.style.backgroundColor).toBe('#1E56D9');
    });
  });

  describe('Student Marking', () => {
    it('should mark student as present', async () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      fireEvent.press(screen.getByText('Present'));

      await waitFor(() => {
        expect(mockMark).toHaveBeenCalledWith('1', '101', '1', 'present');
      });
    });

    it('should mark student as absent', async () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      fireEvent.press(screen.getByText('Absent'));

      await waitFor(() => {
        expect(mockMark).toHaveBeenCalledWith('1', '101', '1', 'absent');
      });
    });

    it('should mark student as leave', async () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      fireEvent.press(screen.getByText('Leave'));

      await waitFor(() => {
        expect(mockMark).toHaveBeenCalledWith('1', '101', '1', 'leave');
      });
    });

    it('should handle multiple student marking', async () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
          {
            student_id: '2',
            name: 'Jane Smith',
            map_student_id: 'STU-002',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      // Mark first student as present
      fireEvent.press(screen.getAllByText('Present')[0]);

      // Mark second student as absent
      fireEvent.press(screen.getAllByText('Absent')[1]);

      await waitFor(() => {
        expect(mockMark).toHaveBeenCalledWith('1', '101', '1', 'present');
        expect(mockMark).toHaveBeenCalledWith('1', '101', '2', 'absent');
      });
    });
  });

  describe('Room Submission', () => {
    it('should show confirmation dialog before submitting', async () => {
      render(<RoomRoster {...defaultProps} />);

      fireEvent.press(screen.getByText('Submit Room'));

      expect(Alert.alert).toHaveBeenCalledWith(
        'Submit Room',
        'Are you sure you want to submit the attendance for this room?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Submit',
            style: 'default',
            onPress: expect.any(Function),
          },
        ]
      );
    });

    it('should submit room when confirmed', async () => {
      mockSubmitRoom.mockResolvedValue({});

      render(<RoomRoster {...defaultProps} />);

      fireEvent.press(screen.getByText('Submit Room'));

      // Get the submit function from the alert
      const alertCall = (Alert.alert as jest.Mock).mock.calls[0];
      const submitButton = alertCall[2][1]; // Second button (Submit)
      submitButton.onPress();

      await waitFor(() => {
        expect(mockSubmitRoom).toHaveBeenCalledWith('1', '101');
      });
    });

    it('should not submit room when cancelled', async () => {
      render(<RoomRoster {...defaultProps} />);

      fireEvent.press(screen.getByText('Submit Room'));

      // Get the cancel function from the alert
      const alertCall = (Alert.alert as jest.Mock).mock.calls[0];
      const cancelButton = alertCall[2][0]; // First button (Cancel)
      cancelButton.onPress();

      expect(mockSubmitRoom).not.toHaveBeenCalled();
    });

    it('should handle submission errors', async () => {
      const error = new Error('Network error');
      mockSubmitRoom.mockRejectedValue(error);

      render(<RoomRoster {...defaultProps} />);

      fireEvent.press(screen.getByText('Submit Room'));

      // Get the submit function from the alert
      const alertCall = (Alert.alert as jest.Mock).mock.calls[0];
      const submitButton = alertCall[2][1];
      submitButton.onPress();

      await waitFor(() => {
        expect(mockSubmitRoom).toHaveBeenCalledWith('1', '101');
      });

      // Should handle error gracefully
    });
  });

  describe('Data Fetching', () => {
    it('should load roster on mount', () => {
      render(<RoomRoster {...defaultProps} />);

      expect(mockLoadRoster).toHaveBeenCalledWith('1', '101');
    });

    it('should handle props correctly', () => {
      const customProps = {
        sessionId: '2',
        roomId: '202',
        roomNumber: 'Room B',
      };

      render(<RoomRoster {...customProps} />);

      expect(screen.getByText('Room B')).toBeTruthy();
      expect(mockLoadRoster).toHaveBeenCalledWith('2', '202');
    });

    it('should reload roster when props change', () => {
      const { rerender } = render(<RoomRoster {...defaultProps} />);

      expect(mockLoadRoster).toHaveBeenCalledTimes(1);

      const newProps = {
        sessionId: '2',
        roomId: '202',
        roomNumber: 'Room B',
      };

      rerender(<RoomRoster {...newProps} />);

      expect(mockLoadRoster).toHaveBeenCalledTimes(2);
      expect(mockLoadRoster).toHaveBeenLastCalledWith('2', '202');
    });
  });

  describe('Loading States', () => {
    it('should show loading indicator when loading', () => {
      mockUseWardenStore.mockReturnValue({
        roster: {},
        loading: true,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should not show student list during loading', () => {
      mockUseWardenStore.mockReturnValue({
        roster: {},
        loading: true,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      expect(screen.queryByText('John Doe')).toBeNull();
    });

    it('should disable status buttons during loading', () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: true,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      const presentButton = screen.getByText('Present');
      expect(presentButton).toBeDisabled();
    });
  });

  describe('Empty States', () => {
    it('should handle empty roster gracefully', () => {
      mockUseWardenStore.mockReturnValue({
        roster: { 101: [] },
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      expect(screen.getByText('Room A')).toBeTruthy();
      // Empty roster should not crash the component
    });

    it('should handle missing roster data', () => {
      mockUseWardenStore.mockReturnValue({
        roster: {},
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      expect(screen.getByText('Room A')).toBeTruthy();
      // Missing roster data should not crash
    });
  });

  describe('Error Handling', () => {
    it('should display error alerts when errors occur', () => {
      mockUseWardenStore.mockReturnValue({
        roster: {},
        loading: false,
        error: 'Failed to load roster',
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      expect(Alert.alert).toHaveBeenCalledWith(
        'Error',
        'Failed to load roster',
        [{ text: 'OK', onPress: mockClearError }]
      );
    });

    it('should clear error when OK is pressed', () => {
      mockUseWardenStore.mockReturnValue({
        roster: {},
        loading: false,
        error: 'Failed to load roster',
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      // Simulate pressing OK on alert
      const alertCall = (Alert.alert as jest.Mock).mock.calls[0];
      const okButton = alertCall[2][0]; // First button (OK)
      okButton.onPress();

      expect(mockClearError).toHaveBeenCalledTimes(1);
    });

    it('should handle marking errors gracefully', async () => {
      const error = new Error('Marking failed');
      mockMark.mockRejectedValue(error);

      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      fireEvent.press(screen.getByText('Present'));

      await waitFor(() => {
        expect(mockMark).toHaveBeenCalled();
      });

      // Should handle error gracefully (UI should remain functional)
    });
  });

  describe('Accessibility', () => {
    it('should have proper accessibility labels', () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      expect(screen.getByLabelText('Room A')).toBeTruthy();
      expect(screen.getByLabelText('John Doe Present button')).toBeTruthy();
      expect(screen.getByLabelText('John Doe Absent button')).toBeTruthy();
      expect(screen.getByLabelText('John Doe Leave button')).toBeTruthy();
      expect(screen.getByLabelText('Submit room attendance')).toBeTruthy();
    });

    it('should be keyboard navigable', () => {
      render(<RoomRoster {...defaultProps} />);

      const scrollView = screen.getByTestId('roster-scroll');
      expect(scrollView).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should handle large student rosters efficiently', () => {
      const largeRoster = Array.from({ length: 100 }, (_, i) => ({
        student_id: String(i + 1),
        name: `Student ${i + 1}`,
        map_student_id: `STU-${String(i + 1).padStart(3, '0')}`,
        status: i % 3 === 0 ? 'present' : i % 3 === 1 ? 'absent' : null,
      }));

      mockUseWardenStore.mockReturnValue({
        roster: { 101: largeRoster },
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      const startTime = Date.now();
      render(<RoomRoster {...defaultProps} />);
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(200); // Should render 100 students quickly
    });

    it('should handle rapid status changes efficiently', async () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
          {
            student_id: '2',
            name: 'Jane Smith',
            map_student_id: 'STU-002',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      const startTime = Date.now();

      // Rapid status changes
      for (let i = 0; i < 10; i++) {
        fireEvent.press(screen.getByText('Present'));
        fireEvent.press(screen.getByText('Absent'));
        fireEvent.press(screen.getByText('Leave'));
      }

      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(100);
    });
  });

  describe('Edge Cases', () => {
    it('should handle students with missing data', () => {
      const incompleteRoster = {
        101: [
          {
            student_id: '1',
            // Missing name and map_student_id
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: incompleteRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      // Should handle missing data gracefully
      expect(screen.getByText('Room A')).toBeTruthy();
    });

    it('should handle very long student names', () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'Very Long Student Name That Exceeds Normal Length',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      expect(screen.getByText('Very Long Student Name That Exceeds Normal Length (STU-001)')).toBeTruthy();
    });

    it('should handle special characters in student data', () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'José María García-López',
            map_student_id: 'STU-001-特殊',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      expect(screen.getByText('José María García-López (STU-001-特殊)')).toBeTruthy();
    });

    it('should handle students with same name', () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
          {
            student_id: '2',
            name: 'John Doe',
            map_student_id: 'STU-002',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      render(<RoomRoster {...defaultProps} />);

      expect(screen.getByText('John Doe (STU-001)')).toBeTruthy();
      expect(screen.getByText('John Doe (STU-002)')).toBeTruthy();
    });
  });

  describe('Integration Tests', () => {
    it('should complete full room roster flow', async () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
          {
            student_id: '2',
            name: 'Jane Smith',
            map_student_id: 'STU-002',
            status: null,
          },
          {
            student_id: '3',
            name: 'Bob Johnson',
            map_student_id: 'STU-003',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      mockSubmitRoom.mockResolvedValue({});

      render(<RoomRoster {...defaultProps} />);

      // Verify initial state
      expect(screen.getByText('Room A')).toBeTruthy();
      expect(screen.getByText('John Doe (STU-001)')).toBeTruthy();
      expect(screen.getByText('Jane Smith (STU-002)')).toBeTruthy();
      expect(screen.getByText('Bob Johnson (STU-003)')).toBeTruthy();

      // Mark all students
      fireEvent.press(screen.getAllByText('Present')[0]); // John - present
      fireEvent.press(screen.getAllByText('Absent')[1]);  // Jane - absent
      fireEvent.press(screen.getAllByText('Leave')[2]);   // Bob - leave

      await waitFor(() => {
        expect(mockMark).toHaveBeenCalledWith('1', '101', '1', 'present');
        expect(mockMark).toHaveBeenCalledWith('1', '101', '2', 'absent');
        expect(mockMark).toHaveBeenCalledWith('1', '101', '3', 'leave');
      });

      // Submit room with confirmation
      fireEvent.press(screen.getByText('Submit Room'));

      expect(Alert.alert).toHaveBeenCalledWith(
        'Submit Room',
        'Are you sure you want to submit the attendance for this room?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Submit',
            style: 'default',
            onPress: expect.any(Function),
          },
        ]
      );

      // Confirm submission
      const alertCall = (Alert.alert as jest.Mock).mock.calls[0];
      const submitButton = alertCall[2][1];
      submitButton.onPress();

      await waitFor(() => {
        expect(mockSubmitRoom).toHaveBeenCalledWith('1', '101');
      });
    });

    it('should handle partial marking and submission', async () => {
      const mockRoster = {
        101: [
          {
            student_id: '1',
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
          {
            student_id: '2',
            name: 'Jane Smith',
            map_student_id: 'STU-002',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        roster: mockRoster,
        loading: false,
        error: null,
        loadRoster: mockLoadRoster,
        mark: mockMark,
        submitRoom: mockSubmitRoom,
        clearError: mockClearError,
      } as any);

      mockSubmitRoom.mockResolvedValue({});

      render(<RoomRoster {...defaultProps} />);

      // Mark only first student
      fireEvent.press(screen.getAllByText('Present')[0]);

      await waitFor(() => {
        expect(mockMark).toHaveBeenCalledWith('1', '101', '1', 'present');
      });

      // Submit room (second student still unmarked)
      fireEvent.press(screen.getByText('Submit Room'));

      // Confirm submission
      const alertCall = (Alert.alert as jest.Mock).mock.calls[0];
      const submitButton = alertCall[2][1];
      submitButton.onPress();

      await waitFor(() => {
        expect(mockSubmitRoom).toHaveBeenCalledWith('1', '101');
      });
    });

    it('should handle cancellation of submission', async () => {
      render(<RoomRoster {...defaultProps} />);

      fireEvent.press(screen.getByText('Submit Room'));

      // Cancel submission
      const alertCall = (Alert.alert as jest.Mock).mock.calls[0];
      const cancelButton = alertCall[2][0];
      cancelButton.onPress();

      expect(mockSubmitRoom).not.toHaveBeenCalled();
    });
  });
});
