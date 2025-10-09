/**
 * RoomMark Screen Tests
 *
 * Comprehensive tests for the RoomMark screen component
 * P1 Priority - Core attendance marking functionality
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import RoomMark from '../../src/screens/Warden/RoomMark';
import { useWardenStore } from '../../src/store/warden';

// Mock dependencies
jest.mock('../../src/store/warden');
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

const mockLoadRoomRoster = jest.fn();
const mockMarkStudent = jest.fn();
const mockSubmitRoom = jest.fn();

const mockUseWardenStore = useWardenStore as jest.MockedFunction<typeof useWardenStore>;

const mockRoute = {
  params: {
    sessionId: 1,
    roomId: 101,
    roomName: 'Room A',
  },
};

describe('RoomMark Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseWardenStore.mockReturnValue({
      loadRoomRoster: mockLoadRoomRoster,
      roster: {},
      markStudent: mockMarkStudent,
      submitRoom: mockSubmitRoom,
      loading: false,
    } as any);
  });

  describe('Rendering', () => {
    it('should render room name correctly', () => {
      render(<RoomMark route={mockRoute as any} />);

      expect(screen.getByText('Room A')).toBeTruthy();
    });

    it('should show loading state when loading', () => {
      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: {},
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: true,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should display student roster when loaded', () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
          {
            student_id: 2,
            name: 'Jane Smith',
            map_student_id: 'STU-002',
            status: 'present',
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      expect(screen.getByText('John Doe (STU-001)')).toBeTruthy();
      expect(screen.getByText('Jane Smith (STU-002)')).toBeTruthy();
    });

    it('should display status buttons for each student', () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      expect(screen.getByText('present')).toBeTruthy();
      expect(screen.getByText('absent')).toBeTruthy();
      expect(screen.getByText('leave')).toBeTruthy();
    });

    it('should display submit button', () => {
      render(<RoomMark route={mockRoute as any} />);

      expect(screen.getByText('Submit Room')).toBeTruthy();
    });
  });

  describe('Student Status Display', () => {
    it('should show unselected status buttons for unmarked students', () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      // All status buttons should be unselected (gray background)
      const presentButton = screen.getByText('present');
      const absentButton = screen.getByText('absent');
      const leaveButton = screen.getByText('leave');

      expect(presentButton.props.style.backgroundColor).toBe('#E7EEF9');
      expect(absentButton.props.style.backgroundColor).toBe('#E7EEF9');
      expect(leaveButton.props.style.backgroundColor).toBe('#E7EEF9');
    });

    it('should show selected status button for marked students', () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: 'present',
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      const presentButton = screen.getByText('present');
      expect(presentButton.props.style.backgroundColor).toBe('#1E56D9');
      expect(presentButton.props.style.color).toBe('#fff');
    });

    it('should handle different status types correctly', () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: 'absent',
          },
          {
            student_id: 2,
            name: 'Jane Smith',
            map_student_id: 'STU-002',
            status: 'leave',
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      const absentButton = screen.getByText('absent');
      const leaveButton = screen.getByText('leave');

      expect(absentButton.props.style.backgroundColor).toBe('#1E56D9');
      expect(leaveButton.props.style.backgroundColor).toBe('#1E56D9');
    });
  });

  describe('Student Marking', () => {
    it('should mark student as present', async () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      fireEvent.press(screen.getByText('present'));

      await waitFor(() => {
        expect(mockMarkStudent).toHaveBeenCalledWith(1, 101, 1, 'present');
      });
    });

    it('should mark student as absent', async () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      fireEvent.press(screen.getByText('absent'));

      await waitFor(() => {
        expect(mockMarkStudent).toHaveBeenCalledWith(1, 101, 1, 'absent');
      });
    });

    it('should mark student as leave', async () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      fireEvent.press(screen.getByText('leave'));

      await waitFor(() => {
        expect(mockMarkStudent).toHaveBeenCalledWith(1, 101, 1, 'leave');
      });
    });

    it('should handle multiple student marking', async () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
          {
            student_id: 2,
            name: 'Jane Smith',
            map_student_id: 'STU-002',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      // Mark first student as present
      fireEvent.press(screen.getAllByText('present')[0]);

      // Mark second student as absent
      fireEvent.press(screen.getAllByText('absent')[1]);

      await waitFor(() => {
        expect(mockMarkStudent).toHaveBeenCalledWith(1, 101, 1, 'present');
        expect(mockMarkStudent).toHaveBeenCalledWith(1, 101, 2, 'absent');
      });
    });

    it('should update UI after marking student', async () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      // Mock the updated roster after marking
      mockUseWardenStore
        .mockReturnValueOnce({
          loadRoomRoster: mockLoadRoomRoster,
          roster: mockRoster,
          markStudent: mockMarkStudent,
          submitRoom: mockSubmitRoom,
          loading: false,
        } as any)
        .mockReturnValueOnce({
          loadRoomRoster: mockLoadRoomRoster,
          roster: {
            101: [
              {
                student_id: 1,
                name: 'John Doe',
                map_student_id: 'STU-001',
                status: 'present',
              },
            ],
          },
          markStudent: mockMarkStudent,
          submitRoom: mockSubmitRoom,
          loading: false,
        } as any);

      const { rerender } = render(<RoomMark route={mockRoute as any} />);

      // Mark student as present
      fireEvent.press(screen.getByText('present'));

      // Re-render with updated state
      rerender(<RoomMark route={mockRoute as any} />);

      const presentButton = screen.getByText('present');
      expect(presentButton.props.style.backgroundColor).toBe('#1E56D9');
      expect(presentButton.props.style.color).toBe('#fff');
    });
  });

  describe('Room Submission', () => {
    it('should submit room successfully', async () => {
      mockSubmitRoom.mockResolvedValue({});

      render(<RoomMark route={mockRoute as any} />);

      fireEvent.press(screen.getByText('Submit Room'));

      await waitFor(() => {
        expect(mockSubmitRoom).toHaveBeenCalledWith(1, 101);
      });

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Submitted');
      });
    });

    it('should handle submission errors', async () => {
      const error = new Error('Network error');
      mockSubmitRoom.mockRejectedValue(error);

      render(<RoomMark route={mockRoute as any} />);

      fireEvent.press(screen.getByText('Submit Room'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Error submitting room');
      });
    });

    it('should show submitting state during submission', async () => {
      // Mock slow submission
      mockSubmitRoom.mockImplementation(() =>
        new Promise(resolve => setTimeout(resolve, 100))
      );

      render(<RoomMark route={mockRoute as any} />);

      fireEvent.press(screen.getByText('Submit Room'));

      // Button should be disabled during submission
      const submitButton = screen.getByText('Submit Room');
      expect(submitButton).toBeDisabled();
    });

    it('should disable submit button during submission', async () => {
      mockSubmitRoom.mockImplementation(() =>
        new Promise(resolve => setTimeout(resolve, 100))
      );

      render(<RoomMark route={mockRoute as any} />);

      fireEvent.press(screen.getByText('Submit Room'));

      const submitButton = screen.getByText('Submit Room');
      expect(submitButton.props.disabled).toBe(true);
    });
  });

  describe('Data Fetching', () => {
    it('should load room roster on mount', () => {
      render(<RoomMark route={mockRoute as any} />);

      expect(mockLoadRoomRoster).toHaveBeenCalledWith(1, 101);
    });

    it('should handle route parameters correctly', () => {
      const customRoute = {
        params: {
          sessionId: 2,
          roomId: 202,
          roomName: 'Room B',
        },
      };

      render(<RoomMark route={customRoute as any} />);

      expect(screen.getByText('Room B')).toBeTruthy();
      expect(mockLoadRoomRoster).toHaveBeenCalledWith(2, 202);
    });
  });

  describe('Loading States', () => {
    it('should show loading indicator when loading', () => {
      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: {},
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: true,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should not show student list during loading', () => {
      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: {},
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: true,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      expect(screen.queryByText('John Doe')).toBeNull();
    });

    it('should disable status buttons during loading', () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: true,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      const presentButton = screen.getByText('present');
      expect(presentButton).toBeDisabled();
    });
  });

  describe('Empty States', () => {
    it('should handle empty roster gracefully', () => {
      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: { 101: [] },
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      expect(screen.getByText('Room A')).toBeTruthy();
      // Empty roster should not crash the component
    });

    it('should handle missing roster data', () => {
      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: {},
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      expect(screen.getByText('Room A')).toBeTruthy();
      // Missing roster data should not crash
    });
  });

  describe('Error Handling', () => {
    it('should handle roster loading errors gracefully', () => {
      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: jest.fn().mockRejectedValue(new Error('Network error')),
        roster: {},
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      expect(screen.getByText('Room A')).toBeTruthy();
      // Should handle errors without crashing
    });

    it('should handle student marking errors', async () => {
      const error = new Error('Marking failed');
      mockMarkStudent.mockRejectedValue(error);

      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      fireEvent.press(screen.getByText('present'));

      await waitFor(() => {
        expect(mockMarkStudent).toHaveBeenCalled();
      });

      // Should handle error gracefully (UI should remain functional)
    });
  });

  describe('Accessibility', () => {
    it('should have proper accessibility labels', () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      expect(screen.getByLabelText('Room A')).toBeTruthy();
      expect(screen.getByLabelText('John Doe present button')).toBeTruthy();
      expect(screen.getByLabelText('John Doe absent button')).toBeTruthy();
      expect(screen.getByLabelText('John Doe leave button')).toBeTruthy();
      expect(screen.getByLabelText('Submit room attendance')).toBeTruthy();
    });

    it('should be keyboard navigable', () => {
      render(<RoomMark route={mockRoute as any} />);

      const flatList = screen.getByTestId('student-list');
      expect(flatList).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should handle large student rosters efficiently', () => {
      const largeRoster = Array.from({ length: 100 }, (_, i) => ({
        student_id: i + 1,
        name: `Student ${i + 1}`,
        map_student_id: `STU-${String(i + 1).padStart(3, '0')}`,
        status: i % 3 === 0 ? 'present' : i % 3 === 1 ? 'absent' : null,
      }));

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: { 101: largeRoster },
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      const startTime = Date.now();
      render(<RoomMark route={mockRoute as any} />);
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(200); // Should render 100 students quickly
    });

    it('should handle rapid status changes efficiently', async () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
          {
            student_id: 2,
            name: 'Jane Smith',
            map_student_id: 'STU-002',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      const startTime = Date.now();

      // Rapid status changes
      for (let i = 0; i < 10; i++) {
        fireEvent.press(screen.getByText('present'));
        fireEvent.press(screen.getByText('absent'));
        fireEvent.press(screen.getByText('leave'));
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
            student_id: 1,
            // Missing name and map_student_id
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: incompleteRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      // Should handle missing data gracefully
      expect(screen.getByText('Room A')).toBeTruthy();
    });

    it('should handle very long student names', () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'Very Long Student Name That Exceeds Normal Length',
            map_student_id: 'STU-001',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      expect(screen.getByText('Very Long Student Name That Exceeds Normal Length (STU-001)')).toBeTruthy();
    });

    it('should handle special characters in student data', () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'José María García-López',
            map_student_id: 'STU-001-特殊',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      expect(screen.getByText('José María García-López (STU-001-特殊)')).toBeTruthy();
    });

    it('should handle students with same name', () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
          {
            student_id: 2,
            name: 'John Doe',
            map_student_id: 'STU-002',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      render(<RoomMark route={mockRoute as any} />);

      expect(screen.getByText('John Doe (STU-001)')).toBeTruthy();
      expect(screen.getByText('John Doe (STU-002)')).toBeTruthy();
    });
  });

  describe('Integration Tests', () => {
    it('should complete full room marking flow', async () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
          {
            student_id: 2,
            name: 'Jane Smith',
            map_student_id: 'STU-002',
            status: null,
          },
          {
            student_id: 3,
            name: 'Bob Johnson',
            map_student_id: 'STU-003',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      mockSubmitRoom.mockResolvedValue({});

      render(<RoomMark route={mockRoute as any} />);

      // Verify initial state
      expect(screen.getByText('Room A')).toBeTruthy();
      expect(screen.getByText('John Doe (STU-001)')).toBeTruthy();
      expect(screen.getByText('Jane Smith (STU-002)')).toBeTruthy();
      expect(screen.getByText('Bob Johnson (STU-003)')).toBeTruthy();

      // Mark all students
      fireEvent.press(screen.getAllByText('present')[0]); // John - present
      fireEvent.press(screen.getAllByText('absent')[1]);  // Jane - absent
      fireEvent.press(screen.getAllByText('leave')[2]);   // Bob - leave

      await waitFor(() => {
        expect(mockMarkStudent).toHaveBeenCalledWith(1, 101, 1, 'present');
        expect(mockMarkStudent).toHaveBeenCalledWith(1, 101, 2, 'absent');
        expect(mockMarkStudent).toHaveBeenCalledWith(1, 101, 3, 'leave');
      });

      // Submit room
      fireEvent.press(screen.getByText('Submit Room'));

      await waitFor(() => {
        expect(mockSubmitRoom).toHaveBeenCalledWith(1, 101);
      });

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Submitted');
      });
    });

    it('should handle partial marking and submission', async () => {
      const mockRoster = {
        101: [
          {
            student_id: 1,
            name: 'John Doe',
            map_student_id: 'STU-001',
            status: null,
          },
          {
            student_id: 2,
            name: 'Jane Smith',
            map_student_id: 'STU-002',
            status: null,
          },
        ],
      };

      mockUseWardenStore.mockReturnValue({
        loadRoomRoster: mockLoadRoomRoster,
        roster: mockRoster,
        markStudent: mockMarkStudent,
        submitRoom: mockSubmitRoom,
        loading: false,
      } as any);

      mockSubmitRoom.mockResolvedValue({});

      render(<RoomMark route={mockRoute as any} />);

      // Mark only first student
      fireEvent.press(screen.getAllByText('present')[0]);

      await waitFor(() => {
        expect(mockMarkStudent).toHaveBeenCalledWith(1, 101, 1, 'present');
      });

      // Submit room (second student still unmarked)
      fireEvent.press(screen.getByText('Submit Room'));

      await waitFor(() => {
        expect(mockSubmitRoom).toHaveBeenCalledWith(1, 101);
      });

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Submitted');
      });
    });
  });
});
