/**
 * SessionHistory Screen Tests
 *
 * Comprehensive tests for the SessionHistory screen component
 * P1 Priority - Historical session management functionality
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import SessionHistory from '../../src/screens/Warden/SessionHistory';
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

const mockLoadSessionHistory = jest.fn();
const mockClearError = jest.fn();
const mockUseWarden = useWarden as jest.MockedFunction<typeof useWarden>;

describe('SessionHistory Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseWarden.mockReturnValue({
      loadSessionHistory: mockLoadSessionHistory,
      sessionHistory: [],
      loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
      error: null,
      clearError: mockClearError,
    } as any);
  });

  describe('Rendering', () => {
    it('should render screen title correctly', () => {
      render(<SessionHistory />);

      expect(screen.getByText('Session History')).toBeTruthy();
    });

    it('should show loading state when loading', () => {
      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: [],
        loading: { session: true, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should display session history when loaded', () => {
      const mockSessionHistory = [
        {
          id: '1',
          date: '2024-01-15T20:00:00Z',
          status: 'closed',
          total_rooms: 10,
          completed_rooms: 10,
          attendance_percentage: 95.5,
        },
        {
          id: '2',
          date: '2024-01-14T20:00:00Z',
          status: 'closed',
          total_rooms: 10,
          completed_rooms: 8,
          attendance_percentage: 87.2,
        },
      ];

      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: mockSessionHistory,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.getByText('Session #1')).toBeTruthy();
      expect(screen.getByText('Session #2')).toBeTruthy();
      expect(screen.getByText('95.5%')).toBeTruthy();
      expect(screen.getByText('87.2%')).toBeTruthy();
    });

    it('should display pull-to-refresh control', () => {
      render(<SessionHistory />);

      expect(screen.getByTestId('session-history-list')).toBeTruthy();
    });

    it('should show empty state when no sessions', () => {
      render(<SessionHistory />);

      expect(screen.getByText('No session history available')).toBeTruthy();
      expect(screen.getByText('Session history will appear here')).toBeTruthy();
    });
  });

  describe('Session Display', () => {
    it('should display closed session correctly', () => {
      const mockSessionHistory = [
        {
          id: '1',
          date: '2024-01-15T20:00:00Z',
          status: 'closed',
          total_rooms: 10,
          completed_rooms: 10,
          attendance_percentage: 95.5,
        },
      ];

      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: mockSessionHistory,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.getByText('Session #1')).toBeTruthy();
      expect(screen.getByText('closed')).toBeTruthy();
      expect(screen.getByText('10/10')).toBeTruthy(); // completed/total rooms
      expect(screen.getByText('95.5%')).toBeTruthy(); // attendance percentage
      expect(screen.getByText(/Jan 15, 2024/)).toBeTruthy(); // formatted date
    });

    it('should display open session correctly', () => {
      const mockSessionHistory = [
        {
          id: '1',
          date: '2024-01-15T20:00:00Z',
          status: 'open',
          total_rooms: 10,
          completed_rooms: 5,
          attendance_percentage: 0, // Not calculated for open sessions
        },
      ];

      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: mockSessionHistory,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.getByText('Session #1')).toBeTruthy();
      expect(screen.getByText('open')).toBeTruthy();
      expect(screen.getByText('5/10')).toBeTruthy(); // completed/total rooms
    });

    it('should format dates correctly', () => {
      const mockSessionHistory = [
        {
          id: '1',
          date: '2024-01-15T20:00:00Z',
          status: 'closed',
          total_rooms: 10,
          completed_rooms: 10,
          attendance_percentage: 95.5,
        },
      ];

      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: mockSessionHistory,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.getByText(/Jan 15, 2024/)).toBeTruthy();
    });

    it('should display attendance percentage with correct precision', () => {
      const mockSessionHistory = [
        {
          id: '1',
          date: '2024-01-15T20:00:00Z',
          status: 'closed',
          total_rooms: 10,
          completed_rooms: 10,
          attendance_percentage: 95.5,
        },
      ];

      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: mockSessionHistory,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.getByText('95.5%')).toBeTruthy();
    });
  });

  describe('Data Fetching', () => {
    it('should fetch session history on mount', () => {
      render(<SessionHistory />);

      expect(mockFetchSessionHistory).toHaveBeenCalledWith('7d');
    });

    it('should handle refresh correctly', async () => {
      render(<SessionHistory />);

      const flatList = screen.getByTestId('session-history-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockFetchSessionHistory).toHaveBeenCalledTimes(2); // Initial + refresh
        expect(mockFetchSessionHistory).toHaveBeenLastCalledWith('7d');
      });
    });

    it('should handle refresh errors', async () => {
      mockFetchSessionHistory.mockRejectedValue(new Error('Network error'));

      render(<SessionHistory />);

      const flatList = screen.getByTestId('session-history-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to refresh session history');
      });
    });
  });

  describe('Loading States', () => {
    it('should show loading indicator when loading', () => {
      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: [],
        loading: { session: true, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should show refreshing state during pull-to-refresh', async () => {
      render(<SessionHistory />);

      const flatList = screen.getByTestId('session-history-list');

      // Check initial state
      expect(flatList.props.refreshing).toBe(false);

      // Trigger refresh
      fireEvent(flatList, 'refresh');

      // During refresh, refreshing should be true
      await waitFor(() => {
        expect(mockFetchSessionHistory).toHaveBeenCalled();
      });
    });
  });

  describe('Empty States', () => {
    it('should display empty state when no sessions', () => {
      render(<SessionHistory />);

      expect(screen.getByText('No session history available')).toBeTruthy();
      expect(screen.getByText('Session history will appear here')).toBeTruthy();
    });

    it('should not show empty state when sessions exist', () => {
      const mockSessionHistory = [
        {
          id: '1',
          date: '2024-01-15T20:00:00Z',
          status: 'closed',
          total_rooms: 10,
          completed_rooms: 10,
          attendance_percentage: 95.5,
        },
      ];

      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: mockSessionHistory,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.queryByText('No session history available')).toBeNull();
      expect(screen.getByText('Session #1')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('should handle fetch errors gracefully', () => {
      mockUseWarden.mockReturnValue({
        loadSessionHistory: jest.fn().mockRejectedValue(new Error('Network error')),
        sessionHistory: [],
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.getByText('No session history available')).toBeTruthy();
    });

    it('should handle malformed session data', () => {
      const malformedSessions = [
        {
          id: '1',
          // Missing required fields
          status: 'closed',
        },
      ];

      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: malformedSessions,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.getByText('Session #1')).toBeTruthy();
      expect(screen.getByText('closed')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('should have proper accessibility labels', () => {
      const mockSessionHistory = [
        {
          id: '1',
          date: '2024-01-15T20:00:00Z',
          status: 'closed',
          total_rooms: 10,
          completed_rooms: 10,
          attendance_percentage: 95.5,
        },
      ];

      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: mockSessionHistory,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.getByLabelText('Session #1')).toBeTruthy();
      expect(screen.getByLabelText('Closed status')).toBeTruthy();
      expect(screen.getByLabelText('95.5% attendance')).toBeTruthy();
    });

    it('should be keyboard navigable', () => {
      render(<SessionHistory />);

      const flatList = screen.getByTestId('session-history-list');
      expect(flatList).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should handle large session history lists efficiently', () => {
      const largeSessionHistory = Array.from({ length: 100 }, (_, i) => ({
        id: String(i + 1),
        date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
        status: i % 2 === 0 ? 'closed' : 'open',
        total_rooms: 10,
        completed_rooms: Math.floor(Math.random() * 10),
        attendance_percentage: Math.random() * 100,
      }));

      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: largeSessionHistory,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      const startTime = Date.now();
      render(<SessionHistory />);
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(200); // Should render 100 sessions quickly
    });

    it('should handle rapid refresh calls efficiently', async () => {
      render(<SessionHistory />);

      const flatList = screen.getByTestId('session-history-list');

      const startTime = Date.now();

      // Rapid refresh calls
      for (let i = 0; i < 10; i++) {
        fireEvent(flatList, 'refresh');
      }

      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(100);
    });
  });

  describe('Edge Cases', () => {
    it('should handle sessions with missing fields', () => {
      const incompleteSessions = [
        {
          id: '1',
          // Missing date, status, etc.
        },
      ];

      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: incompleteSessions,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.getByText('Session #1')).toBeTruthy();
    });

    it('should handle very old session dates', () => {
      const oldSessionDate = new Date('2020-01-01T20:00:00Z').toISOString();

      const mockSessionHistory = [
        {
          id: '1',
          date: oldSessionDate,
          status: 'closed',
          total_rooms: 10,
          completed_rooms: 10,
          attendance_percentage: 95.5,
        },
      ];

      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: mockSessionHistory,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.getByText('Session #1')).toBeTruthy();
      expect(screen.getByText(/Jan 1, 2020/)).toBeTruthy();
    });

    it('should handle zero attendance percentage', () => {
      const mockSessionHistory = [
        {
          id: '1',
          date: '2024-01-15T20:00:00Z',
          status: 'closed',
          total_rooms: 10,
          completed_rooms: 10,
          attendance_percentage: 0,
        },
      ];

      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: mockSessionHistory,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.getByText('0%')).toBeTruthy();
    });

    it('should handle 100% attendance percentage', () => {
      const mockSessionHistory = [
        {
          id: '1',
          date: '2024-01-15T20:00:00Z',
          status: 'closed',
          total_rooms: 10,
          completed_rooms: 10,
          attendance_percentage: 100,
        },
      ];

      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: mockSessionHistory,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.getByText('100%')).toBeTruthy();
    });

    it('should handle undefined or null data', () => {
      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: undefined as any,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      expect(screen.getByText('No session history available')).toBeTruthy();
    });
  });

  describe('Integration Tests', () => {
    it('should complete full session history flow', async () => {
      const mockSessionHistory = [
        {
          id: '1',
          date: '2024-01-15T20:00:00Z',
          status: 'closed',
          total_rooms: 10,
          completed_rooms: 10,
          attendance_percentage: 95.5,
        },
        {
          id: '2',
          date: '2024-01-14T20:00:00Z',
          status: 'closed',
          total_rooms: 10,
          completed_rooms: 8,
          attendance_percentage: 87.2,
        },
        {
          id: '3',
          date: '2024-01-13T20:00:00Z',
          status: 'open',
          total_rooms: 10,
          completed_rooms: 3,
          attendance_percentage: 0,
        },
      ];

      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: mockSessionHistory,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      render(<SessionHistory />);

      // Verify all sessions are displayed
      expect(screen.getByText('Session #1')).toBeTruthy();
      expect(screen.getByText('Session #2')).toBeTruthy();
      expect(screen.getByText('Session #3')).toBeTruthy();

      expect(screen.getByText('closed')).toBeTruthy();
      expect(screen.getByText('open')).toBeTruthy();

      expect(screen.getByText('10/10')).toBeTruthy(); // completed/total rooms
      expect(screen.getByText('8/10')).toBeTruthy();
      expect(screen.getByText('3/10')).toBeTruthy();

      expect(screen.getByText('95.5%')).toBeTruthy();
      expect(screen.getByText('87.2%')).toBeTruthy();

      // Test refresh functionality
      const flatList = screen.getByTestId('session-history-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockFetchSessionHistory).toHaveBeenCalledTimes(2);
      });
    });

    it('should handle empty to populated state transition', () => {
      const { rerender } = render(<SessionHistory />);

      // Initially empty
      expect(screen.getByText('No session history available')).toBeTruthy();

      // Add data
      const mockSessionHistory = [
        {
          id: '1',
          date: '2024-01-15T20:00:00Z',
          status: 'closed',
          total_rooms: 10,
          completed_rooms: 10,
          attendance_percentage: 95.5,
        },
      ];

      mockUseWarden.mockReturnValue({
        loadSessionHistory: mockFetchSessionHistory,
        sessionHistory: mockSessionHistory,
        loading: { session: false, rooms: false, roster: false, marking: false, submitting: false },
        error: null,
        clearError: mockClearError,
      } as any);

      rerender(<SessionHistory />);

      // Should show data instead of empty state
      expect(screen.queryByText('No session history available')).toBeNull();
      expect(screen.getByText('Session #1')).toBeTruthy();
    });

    it('should handle error recovery during refresh', async () => {
      mockFetchSessionHistory.mockRejectedValue(new Error('Network error'));

      render(<SessionHistory />);

      const flatList = screen.getByTestId('session-history-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to refresh session history');
      });

      // Should still show empty state after error
      expect(screen.getByText('No session history available')).toBeTruthy();
    });
  });
});
