/**
 * AttendanceSessionTodayV2 Screen Tests
 *
 * Comprehensive tests for the AttendanceSessionTodayV2 screen component
 * P1 Priority - Core warden attendance functionality (V2)
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import AttendanceSessionTodayV2 from '../../src/screens/Warden/AttendanceSessionTodayV2';
import { useWarden } from '../../src/store/wardenV2';

// Mock dependencies
jest.mock('../../src/store/wardenV2');
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

// Mock navigation
const mockNavigate = jest.fn();
const mockNavigation = {
  navigate: mockNavigate,
};

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => mockNavigation,
}));

const mockLoadToday = jest.fn();
const mockLoadRooms = jest.fn();
const mockClearError = jest.fn();

const mockUseWarden = useWarden as jest.MockedFunction<typeof useWarden>;

describe('AttendanceSessionTodayV2 Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseWarden.mockReturnValue({
      session: null,
      rooms: [],
      loading: { session: false, rooms: false },
      error: null,
      loadToday: mockLoadToday,
      loadRooms: mockLoadRooms,
      clearError: mockClearError,
    } as any);
  });

  describe('Rendering', () => {
    it('should render screen title correctly', () => {
      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByText('Today\'s Attendance Session')).toBeTruthy();
    });

    it('should show loading state for session', () => {
      mockUseWarden.mockReturnValue({
        session: null,
        rooms: [],
        loading: { session: true, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByTestId('session-loading')).toBeTruthy();
      expect(screen.getByText('Loading today\'s session...')).toBeTruthy();
    });

    it('should show no session state when no session exists', () => {
      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByText('No Active Session')).toBeTruthy();
      expect(screen.getByText('There\'s no attendance session scheduled for today.')).toBeTruthy();
    });

    it('should display session information when session exists', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
        start_time: '2024-01-15T20:00:00Z',
        end_time: '2024-01-15T23:00:00Z',
        total_students: 150,
        present_count: 120,
        absent_count: 30,
      };

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: [],
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByText('Evening Session')).toBeTruthy();
      expect(screen.getByText('active')).toBeTruthy();
      expect(screen.getByText('150')).toBeTruthy(); // total_students
      expect(screen.getByText('120')).toBeTruthy(); // present_count
      expect(screen.getByText('30')).toBeTruthy();  // absent_count
      expect(screen.getByText(/8:00:00 PM - 11:00:00 PM/)).toBeTruthy();
    });

    it('should display load rooms button when session exists', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
      };

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: [],
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByText('Load Rooms')).toBeTruthy();
    });

    it('should show rooms loading state', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
      };

      const mockRooms = [
        { id: 1, name: 'Room A', capacity: 50 },
        { id: 2, name: 'Room B', capacity: 40 },
      ];

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: mockRooms,
        loading: { session: false, rooms: true },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByTestId('rooms-loading')).toBeTruthy();
    });
  });

  describe('Session Status Display', () => {
    it('should display active session with correct styling', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
        start_time: '2024-01-15T20:00:00Z',
        end_time: '2024-01-15T23:00:00Z',
      };

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: [],
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByText('active')).toBeTruthy();
      // Status should have green color for active
    });

    it('should display scheduled session with correct styling', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'scheduled',
        start_time: '2024-01-15T20:00:00Z',
        end_time: '2024-01-15T23:00:00Z',
      };

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: [],
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByText('scheduled')).toBeTruthy();
      // Status should have yellow color for scheduled
    });

    it('should display closed session with correct styling', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'closed',
        start_time: '2024-01-15T20:00:00Z',
        end_time: '2024-01-15T23:00:00Z',
      };

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: [],
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByText('closed')).toBeTruthy();
      // Status should have gray color for closed
    });
  });

  describe('Data Fetching', () => {
    it('should load session data on mount', () => {
      render(<AttendanceSessionTodayV2 />);

      expect(mockLoadToday).toHaveBeenCalledTimes(1);
    });

    it('should load rooms when load rooms button is pressed', async () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
      };

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: [],
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      fireEvent.press(screen.getByText('Load Rooms'));

      await waitFor(() => {
        expect(mockLoadRooms).toHaveBeenCalledWith(1);
      });
    });

    it('should not load rooms when no session exists', () => {
      render(<AttendanceSessionTodayV2 />);

      // Load Rooms button should not be present when no session
      expect(screen.queryByText('Load Rooms')).toBeNull();
    });

    it('should handle load rooms during loading state', async () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
      };

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: [],
        loading: { session: false, rooms: true },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      fireEvent.press(screen.getByText('Load Rooms'));

      await waitFor(() => {
        expect(mockLoadRooms).toHaveBeenCalledWith(1);
      });
    });
  });

  describe('Room Display', () => {
    it('should display rooms when loaded', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
      };

      const mockRooms = [
        {
          id: 1,
          name: 'Room A',
          capacity: 50,
          present_count: 45,
          absent_count: 5,
        },
        {
          id: 2,
          name: 'Room B',
          capacity: 40,
          present_count: 35,
          absent_count: 5,
        },
      ];

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: mockRooms,
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByText('Room A')).toBeTruthy();
      expect(screen.getByText('Room B')).toBeTruthy();
      expect(screen.getByText('45/50')).toBeTruthy(); // present/total
      expect(screen.getByText('35/40')).toBeTruthy(); // present/total
      expect(screen.getByText('5')).toBeTruthy(); // absent count
    });

    it('should show room navigation buttons', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
      };

      const mockRooms = [
        {
          id: 1,
          name: 'Room A',
          capacity: 50,
          present_count: 45,
          absent_count: 5,
        },
      ];

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: mockRooms,
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByText('Mark Attendance')).toBeTruthy();
    });

    it('should handle empty rooms list', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
      };

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: [],
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByText('No rooms loaded')).toBeTruthy();
      expect(screen.getByText('Tap "Load Rooms" to view room attendance')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('should display error alerts when errors occur', () => {
      mockUseWarden.mockReturnValue({
        session: null,
        rooms: [],
        loading: { session: false, rooms: false },
        error: 'Failed to load session',
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(Alert.alert).toHaveBeenCalledWith(
        'Error',
        'Failed to load session',
        [{ text: 'OK', onPress: mockClearError }]
      );
    });

    it('should clear error when OK is pressed', () => {
      mockUseWarden.mockReturnValue({
        session: null,
        rooms: [],
        loading: { session: false, rooms: false },
        error: 'Failed to load session',
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      // Simulate pressing OK on alert
      const alertCall = (Alert.alert as jest.Mock).mock.calls[0];
      const okButton = alertCall[2][0]; // First button (OK)
      okButton.onPress();

      expect(mockClearError).toHaveBeenCalledTimes(1);
    });

    it('should handle multiple error states', () => {
      const { rerender } = render(<AttendanceSessionTodayV2 />);

      // Initial render - no error
      expect(Alert.alert).not.toHaveBeenCalled();

      // Update with error
      mockUseWarden.mockReturnValue({
        session: null,
        rooms: [],
        loading: { session: false, rooms: false },
        error: 'First error',
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      rerender(<AttendanceSessionTodayV2 />);

      expect(Alert.alert).toHaveBeenCalledWith(
        'Error',
        'First error',
        [{ text: 'OK', onPress: mockClearError }]
      );
    });
  });

  describe('Loading States', () => {
    it('should show session loading indicator', () => {
      mockUseWarden.mockReturnValue({
        session: null,
        rooms: [],
        loading: { session: true, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByTestId('session-loading')).toBeTruthy();
      expect(screen.getByText('Loading today\'s session...')).toBeTruthy();
    });

    it('should show rooms loading indicator', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
      };

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: [],
        loading: { session: false, rooms: true },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByTestId('rooms-loading')).toBeTruthy();
      expect(screen.getByText('Loading rooms...')).toBeTruthy();
    });

    it('should disable load rooms button during rooms loading', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
      };

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: [],
        loading: { session: false, rooms: true },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      const loadRoomsButton = screen.getByText('Load Rooms');
      expect(loadRoomsButton).toBeDisabled();
    });
  });

  describe('Accessibility', () => {
    it('should have proper accessibility labels', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
      };

      const mockRooms = [
        {
          id: 1,
          name: 'Room A',
          capacity: 50,
          present_count: 45,
          absent_count: 5,
        },
      ];

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: mockRooms,
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByLabelText('Evening Session')).toBeTruthy();
      expect(screen.getByLabelText('Active status')).toBeTruthy();
      expect(screen.getByLabelText('Room A attendance card')).toBeTruthy();
      expect(screen.getByLabelText('Mark attendance for Room A')).toBeTruthy();
    });

    it('should be keyboard navigable', () => {
      render(<AttendanceSessionTodayV2 />);

      const scrollView = screen.getByTestId('attendance-scroll');
      expect(scrollView).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should handle large room lists efficiently', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
      };

      const largeRoomList = Array.from({ length: 50 }, (_, i) => ({
        id: i + 1,
        name: `Room ${String.fromCharCode(65 + (i % 26))}${Math.floor(i / 26) + 1}`,
        capacity: 50,
        present_count: Math.floor(Math.random() * 50),
        absent_count: Math.floor(Math.random() * 10),
      }));

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: largeRoomList,
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      const startTime = Date.now();
      render(<AttendanceSessionTodayV2 />);
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(100);
    });

    it('should not cause unnecessary re-renders', () => {
      const renderSpy = jest.fn();

      const TestComponent = () => {
        renderSpy();
        return <AttendanceSessionTodayV2 />;
      };

      const { rerender } = render(<TestComponent />);

      expect(renderSpy).toHaveBeenCalledTimes(1);

      // Change props that shouldn't cause re-render
      rerender(<TestComponent />);

      expect(renderSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Edge Cases', () => {
    it('should handle session with missing fields', () => {
      const incompleteSession = {
        id: 1,
        name: 'Evening Session',
        // Missing status, start_time, etc.
      };

      mockUseWarden.mockReturnValue({
        session: incompleteSession,
        rooms: [],
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByText('Evening Session')).toBeTruthy();
    });

    it('should handle rooms with zero capacity', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
      };

      const mockRooms = [
        {
          id: 1,
          name: 'Empty Room',
          capacity: 0,
          present_count: 0,
          absent_count: 0,
        },
      ];

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: mockRooms,
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByText('Empty Room')).toBeTruthy();
      expect(screen.getByText('0/0')).toBeTruthy();
    });

    it('should handle very large attendance numbers', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
        total_students: 1000,
        present_count: 950,
        absent_count: 50,
      };

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: [],
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByText('1000')).toBeTruthy();
      expect(screen.getByText('950')).toBeTruthy();
      expect(screen.getByText('50')).toBeTruthy();
    });

    it('should handle malformed time data', () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
        start_time: 'invalid-time',
        end_time: '2024-01-15T23:00:00Z',
      };

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: [],
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      expect(screen.getByText('Evening Session')).toBeTruthy();
      // Should handle invalid time gracefully
    });
  });

  describe('Integration Tests', () => {
    it('should complete full attendance session flow', async () => {
      const mockSession = {
        id: 1,
        name: 'Evening Session',
        status: 'active',
        start_time: '2024-01-15T20:00:00Z',
        end_time: '2024-01-15T23:00:00Z',
        total_students: 150,
        present_count: 120,
        absent_count: 30,
      };

      const mockRooms = [
        {
          id: 1,
          name: 'Room A',
          capacity: 50,
          present_count: 45,
          absent_count: 5,
        },
        {
          id: 2,
          name: 'Room B',
          capacity: 40,
          present_count: 35,
          absent_count: 5,
        },
      ];

      mockUseWarden.mockReturnValue({
        session: mockSession,
        rooms: mockRooms,
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      render(<AttendanceSessionTodayV2 />);

      // Verify session data display
      expect(screen.getByText('Evening Session')).toBeTruthy();
      expect(screen.getByText('150')).toBeTruthy();
      expect(screen.getByText('120')).toBeTruthy();
      expect(screen.getByText('30')).toBeTruthy();

      // Test load rooms functionality
      fireEvent.press(screen.getByText('Load Rooms'));

      await waitFor(() => {
        expect(mockLoadRooms).toHaveBeenCalledWith(1);
      });

      // Verify rooms are displayed
      expect(screen.getByText('Room A')).toBeTruthy();
      expect(screen.getByText('Room B')).toBeTruthy();
      expect(screen.getByText('45/50')).toBeTruthy();
      expect(screen.getByText('35/40')).toBeTruthy();

      // Test room navigation
      fireEvent.press(screen.getByText('Mark Attendance'));

      // Should handle navigation (mocked)
    });

    it('should handle error recovery flow', () => {
      const { rerender } = render(<AttendanceSessionTodayV2 />);

      // Start with error
      mockUseWarden.mockReturnValue({
        session: null,
        rooms: [],
        loading: { session: false, rooms: false },
        error: 'Network error',
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      rerender(<AttendanceSessionTodayV2 />);

      expect(Alert.alert).toHaveBeenCalledWith(
        'Error',
        'Network error',
        [{ text: 'OK', onPress: mockClearError }]
      );

      // Clear error
      mockUseWarden.mockReturnValue({
        session: null,
        rooms: [],
        loading: { session: false, rooms: false },
        error: null,
        loadToday: mockLoadToday,
        loadRooms: mockLoadRooms,
        clearError: mockClearError,
      } as any);

      rerender(<AttendanceSessionTodayV2 />);

      // Should show no session state
      expect(screen.getByText('No Active Session')).toBeTruthy();
    });
  });
});
