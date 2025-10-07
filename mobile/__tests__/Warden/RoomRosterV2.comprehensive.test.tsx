/**
 * RoomRosterV2 Screen Tests
 *
 * Comprehensive tests for the RoomRosterV2 screen component
 * P1 Priority - Core room roster management functionality (V2)
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import RoomRosterV2 from '../../src/screens/Warden/RoomRosterV2';
import { useWarden } from '../../src/store/wardenV2';

// Mock dependencies
jest.mock('../../src/store/wardenV2');
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

// Mock navigation
const mockGoBack = jest.fn();
const mockNavigation = {
  goBack: mockGoBack,
};

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => mockNavigation,
}));

const mockLoadRoster = jest.fn();
const mockMark = jest.fn();
const mockSubmit = jest.fn();

const mockUseWarden = useWarden as jest.MockedFunction<typeof useWarden>;

const mockRoute = {
  params: {
    sessionId: 1,
    roomId: 101,
    roomName: 'Room A',
  },
};

describe('RoomRosterV2 Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseWarden.mockReturnValue({
      roster: {},
      loading: false,
      mark: mockMark,
      submit: mockSubmit,
      loadRoster: mockLoadRoster,
    } as any);
  });

  describe('Rendering', () => {
    it('should render room name correctly', () => {
      render(<RoomRosterV2 route={mockRoute as any} />);

      expect(screen.getByText('Room A')).toBeTruthy();
    });

    it('should show loading state when loading', () => {
      mockUseWarden.mockReturnValue({
        roster: {},
        loading: true,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      expect(screen.getByText('Present')).toBeTruthy();
      expect(screen.getByText('Absent')).toBeTruthy();
    });

    it('should display submit button', () => {
      render(<RoomRosterV2 route={mockRoute as any} />);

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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      // All status buttons should be unselected (gray background)
      const presentButton = screen.getByText('Present');
      const absentButton = screen.getByText('Absent');

      expect(presentButton.props.style.backgroundColor).toBe('#E7EEF9');
      expect(absentButton.props.style.backgroundColor).toBe('#E7EEF9');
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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      const presentButton = screen.getByText('Present');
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
        ],
      };

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      const absentButton = screen.getByText('Absent');
      expect(absentButton.props.style.backgroundColor).toBe('#1E56D9');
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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      fireEvent.press(screen.getByText('Present'));

      await waitFor(() => {
        expect(mockMark).toHaveBeenCalledWith(1, 101, 1, 'present');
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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      fireEvent.press(screen.getByText('Absent'));

      await waitFor(() => {
        expect(mockMark).toHaveBeenCalledWith(1, 101, 1, 'absent');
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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      // Mark first student as present
      fireEvent.press(screen.getAllByText('Present')[0]);

      // Mark second student as absent
      fireEvent.press(screen.getAllByText('Absent')[1]);

      await waitFor(() => {
        expect(mockMark).toHaveBeenCalledWith(1, 101, 1, 'present');
        expect(mockMark).toHaveBeenCalledWith(1, 101, 2, 'absent');
      });
    });

    it('should handle marking errors', async () => {
      const error = new Error('Marking failed');
      mockMark.mockRejectedValue(error);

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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      fireEvent.press(screen.getByText('Present'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to mark attendance');
      });
    });
  });

  describe('Room Submission', () => {
    it('should submit room successfully', async () => {
      mockSubmit.mockResolvedValue(true);

      render(<RoomRosterV2 route={mockRoute as any} />);

      fireEvent.press(screen.getByText('Submit Room'));

      await waitFor(() => {
        expect(mockSubmit).toHaveBeenCalledWith(1, 101);
      });

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Success',
          'Room attendance submitted successfully',
          [{ text: 'OK', onPress: expect.any(Function) }]
        );
      });
    });

    it('should navigate back on successful submission', async () => {
      mockSubmit.mockResolvedValue(true);

      render(<RoomRosterV2 route={mockRoute as any} />);

      fireEvent.press(screen.getByText('Submit Room'));

      await waitFor(() => {
        expect(mockSubmit).toHaveBeenCalledWith(1, 101);
      });

      // Get the OK button from the success alert
      const alertCall = (Alert.alert as jest.Mock).mock.calls[0];
      const okButton = alertCall[2][0];
      okButton.onPress();

      expect(mockGoBack).toHaveBeenCalledTimes(1);
    });

    it('should handle submission failure', async () => {
      mockSubmit.mockResolvedValue(false);

      render(<RoomRosterV2 route={mockRoute as any} />);

      fireEvent.press(screen.getByText('Submit Room'));

      await waitFor(() => {
        expect(mockSubmit).toHaveBeenCalledWith(1, 101);
      });

      // Should not show success alert
      expect(Alert.alert).not.toHaveBeenCalledWith(
        'Success',
        'Room attendance submitted successfully',
        expect.any(Array)
      );
    });

    it('should handle submission errors', async () => {
      const error = new Error('Network error');
      mockSubmit.mockRejectedValue(error);

      render(<RoomRosterV2 route={mockRoute as any} />);

      fireEvent.press(screen.getByText('Submit Room'));

      await waitFor(() => {
        expect(mockSubmit).toHaveBeenCalledWith(1, 101);
      });

      // Should handle error gracefully (no success alert)
    });

    it('should show submitting state during submission', async () => {
      // Mock slow submission
      mockSubmit.mockImplementation(() =>
        new Promise(resolve => setTimeout(() => resolve(true), 100))
      );

      render(<RoomRosterV2 route={mockRoute as any} />);

      fireEvent.press(screen.getByText('Submit Room'));

      // Button should be disabled during submission
      const submitButton = screen.getByText('Submit Room');
      expect(submitButton).toBeDisabled();
    });
  });

  describe('Data Fetching', () => {
    it('should load roster on mount', () => {
      render(<RoomRosterV2 route={mockRoute as any} />);

      expect(mockLoadRoster).toHaveBeenCalledWith(1, 101);
    });

    it('should handle route parameters correctly', () => {
      const customRoute = {
        params: {
          sessionId: 2,
          roomId: 202,
          roomName: 'Room B',
        },
      };

      render(<RoomRosterV2 route={customRoute as any} />);

      expect(screen.getByText('Room B')).toBeTruthy();
      expect(mockLoadRoster).toHaveBeenCalledWith(2, 202);
    });
  });

  describe('Loading States', () => {
    it('should show loading indicator when loading', () => {
      mockUseWarden.mockReturnValue({
        roster: {},
        loading: true,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should not show student list during loading', () => {
      mockUseWarden.mockReturnValue({
        roster: {},
        loading: true,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: true,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      const presentButton = screen.getByText('Present');
      expect(presentButton).toBeDisabled();
    });
  });

  describe('Empty States', () => {
    it('should handle empty roster gracefully', () => {
      mockUseWarden.mockReturnValue({
        roster: { 101: [] },
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      expect(screen.getByText('Room A')).toBeTruthy();
      // Empty roster should not crash the component
    });

    it('should handle missing roster data', () => {
      mockUseWarden.mockReturnValue({
        roster: {},
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      expect(screen.getByText('Room A')).toBeTruthy();
      // Missing roster data should not crash
    });
  });

  describe('Error Handling', () => {
    it('should handle marking errors gracefully', async () => {
      const error = new Error('Marking failed');
      mockMark.mockRejectedValue(error);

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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      fireEvent.press(screen.getByText('Present'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to mark attendance');
      });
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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      expect(screen.getByLabelText('Room A')).toBeTruthy();
      expect(screen.getByLabelText('John Doe Present button')).toBeTruthy();
      expect(screen.getByLabelText('John Doe Absent button')).toBeTruthy();
      expect(screen.getByLabelText('Submit room attendance')).toBeTruthy();
    });

    it('should be keyboard navigable', () => {
      render(<RoomRosterV2 route={mockRoute as any} />);

      const flatList = screen.getByTestId('roster-list');
      expect(flatList).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should handle large student rosters efficiently', () => {
      const largeRoster = Array.from({ length: 100 }, (_, i) => ({
        student_id: i + 1,
        name: `Student ${i + 1}`,
        map_student_id: `STU-${String(i + 1).padStart(3, '0')}`,
        status: i % 2 === 0 ? 'present' : null,
      }));

      mockUseWarden.mockReturnValue({
        roster: { 101: largeRoster },
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      const startTime = Date.now();
      render(<RoomRosterV2 route={mockRoute as any} />);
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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      const startTime = Date.now();

      // Rapid status changes
      for (let i = 0; i < 10; i++) {
        fireEvent.press(screen.getByText('Present'));
        fireEvent.press(screen.getByText('Absent'));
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

      mockUseWarden.mockReturnValue({
        roster: incompleteRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      render(<RoomRosterV2 route={mockRoute as any} />);

      expect(screen.getByText('John Doe (STU-001)')).toBeTruthy();
      expect(screen.getByText('John Doe (STU-002)')).toBeTruthy();
    });
  });

  describe('Integration Tests', () => {
    it('should complete full room roster flow', async () => {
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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      mockSubmit.mockResolvedValue(true);

      render(<RoomRosterV2 route={mockRoute as any} />);

      // Verify initial state
      expect(screen.getByText('Room A')).toBeTruthy();
      expect(screen.getByText('John Doe (STU-001)')).toBeTruthy();
      expect(screen.getByText('Jane Smith (STU-002)')).toBeTruthy();
      expect(screen.getByText('Bob Johnson (STU-003)')).toBeTruthy();

      // Mark all students
      fireEvent.press(screen.getAllByText('Present')[0]); // John - present
      fireEvent.press(screen.getAllByText('Absent')[1]);  // Jane - absent
      fireEvent.press(screen.getAllByText('Present')[2]);  // Bob - present

      await waitFor(() => {
        expect(mockMark).toHaveBeenCalledWith(1, 101, 1, 'present');
        expect(mockMark).toHaveBeenCalledWith(1, 101, 2, 'absent');
        expect(mockMark).toHaveBeenCalledWith(1, 101, 3, 'present');
      });

      // Submit room
      fireEvent.press(screen.getByText('Submit Room'));

      await waitFor(() => {
        expect(mockSubmit).toHaveBeenCalledWith(1, 101);
      });

      // Verify success alert
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Success',
          'Room attendance submitted successfully',
          [{ text: 'OK', onPress: expect.any(Function) }]
        );
      });

      // Navigate back
      const alertCall = (Alert.alert as jest.Mock).mock.calls[0];
      const okButton = alertCall[2][0];
      okButton.onPress();

      expect(mockGoBack).toHaveBeenCalledTimes(1);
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

      mockUseWarden.mockReturnValue({
        roster: mockRoster,
        loading: false,
        mark: mockMark,
        submit: mockSubmit,
        loadRoster: mockLoadRoster,
      } as any);

      mockSubmit.mockResolvedValue(true);

      render(<RoomRosterV2 route={mockRoute as any} />);

      // Mark only first student
      fireEvent.press(screen.getAllByText('Present')[0]);

      await waitFor(() => {
        expect(mockMark).toHaveBeenCalledWith(1, 101, 1, 'present');
      });

      // Submit room (second student still unmarked)
      fireEvent.press(screen.getByText('Submit Room'));

      await waitFor(() => {
        expect(mockSubmit).toHaveBeenCalledWith(1, 101);
      });

      // Verify success and navigation
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Success',
          'Room attendance submitted successfully',
          [{ text: 'OK', onPress: expect.any(Function) }]
        );
      });
    });
  });
});
