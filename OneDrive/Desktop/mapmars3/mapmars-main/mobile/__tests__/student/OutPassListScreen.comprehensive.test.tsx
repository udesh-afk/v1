/**
 * OutPassListScreen Tests
 *
 * Comprehensive tests for the OutPassListScreen component
 * P1 Priority - Core out-pass management functionality
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { OutPassListScreen } from '../../src/screens/Student/OutPass/OutPassListScreen';
import { useOutPassStore } from '../../src/store/outpass';
import { useAuthStore } from '../../src/store/auth';

// Mock dependencies
jest.mock('../../src/store/outpass');
jest.mock('../../src/store/auth');
jest.mock('../../src/components/outpass/OutPassCard', () => 'OutPassCard');
jest.mock('../../src/components/outpass/Text', () => 'Text');

// Mock navigation
const mockNavigate = jest.fn();
const mockNavigation = {
  navigate: mockNavigate,
};

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => mockNavigation,
}));

const mockFetchAll = jest.fn();
const mockLogout = jest.fn();

const mockUseOutPassStore = useOutPassStore as jest.MockedFunction<typeof useOutPassStore>;
const mockUseAuthStore = useAuthStore as jest.MockedFunction<typeof useAuthStore>;

describe('OutPassListScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseOutPassStore.mockReturnValue({
      outpasses: [],
      loading: false,
      error: null,
      fetchAll: mockFetchAll,
      pendingSync: 0,
    } as any);
    mockUseAuthStore.mockReturnValue({
      logout: mockLogout,
    } as any);
  });

  describe('Rendering', () => {
    it('should render screen title correctly', () => {
      render(<OutPassListScreen />);

      expect(screen.getByText('Out Passes')).toBeTruthy();
    });

    it('should display logout button', () => {
      render(<OutPassListScreen />);

      expect(screen.getByText('Logout')).toBeTruthy();
    });

    it('should show loading state when loading', () => {
      mockUseOutPassStore.mockReturnValue({
        outpasses: [],
        loading: true,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByTestId('refresh-control')).toBeTruthy();
    });

    it('should display out-passes when loaded', () => {
      const mockOutPasses = [
        {
          id: '1',
          student_id: 'STU-001',
          purpose: 'Medical appointment',
          start_time: '2024-01-15T10:00:00Z',
          end_time: '2024-01-15T18:00:00Z',
          status: 'approved',
        },
        {
          id: '2',
          student_id: 'STU-001',
          purpose: 'Family visit',
          start_time: '2024-01-16T14:00:00Z',
          end_time: '2024-01-16T20:00:00Z',
          status: 'pending',
        },
      ];

      mockUseOutPassStore.mockReturnValue({
        outpasses: mockOutPasses,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByText('Medical appointment')).toBeTruthy();
      expect(screen.getByText('Family visit')).toBeTruthy();
    });

    it('should display pull-to-refresh control', () => {
      render(<OutPassListScreen />);

      expect(screen.getByTestId('outpass-list')).toBeTruthy();
    });

    it('should show empty state when no out-passes', () => {
      render(<OutPassListScreen />);

      expect(screen.getByText('No out passes yet.')).toBeTruthy();
    });

    it('should show sync banner when pending sync exists', () => {
      mockUseOutPassStore.mockReturnValue({
        outpasses: [],
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 3,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByText('Pending Sync: 3')).toBeTruthy();
    });

    it('should not show sync banner when no pending sync', () => {
      render(<OutPassListScreen />);

      expect(screen.queryByText(/Pending Sync/)).toBeNull();
    });

    it('should display error message when error exists', () => {
      mockUseOutPassStore.mockReturnValue({
        outpasses: [],
        loading: false,
        error: 'Failed to load out-passes',
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByText('Failed to load out-passes')).toBeTruthy();
    });
  });

  describe('OutPass Display', () => {
    it('should display approved out-pass correctly', () => {
      const mockOutPasses = [
        {
          id: '1',
          student_id: 'STU-001',
          purpose: 'Medical appointment',
          start_time: '2024-01-15T10:00:00Z',
          end_time: '2024-01-15T18:00:00Z',
          status: 'approved',
        },
      ];

      mockUseOutPassStore.mockReturnValue({
        outpasses: mockOutPasses,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByText('Medical appointment')).toBeTruthy();
      expect(screen.getByText('approved')).toBeTruthy();
    });

    it('should display pending out-pass correctly', () => {
      const mockOutPasses = [
        {
          id: '1',
          student_id: 'STU-001',
          purpose: 'Family visit',
          start_time: '2024-01-16T14:00:00Z',
          end_time: '2024-01-16T20:00:00Z',
          status: 'pending',
        },
      ];

      mockUseOutPassStore.mockReturnValue({
        outpasses: mockOutPasses,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByText('Family visit')).toBeTruthy();
      expect(screen.getByText('pending')).toBeTruthy();
    });

    it('should display rejected out-pass correctly', () => {
      const mockOutPasses = [
        {
          id: '1',
          student_id: 'STU-001',
          purpose: 'Sports event',
          start_time: '2024-01-17T09:00:00Z',
          end_time: '2024-01-17T17:00:00Z',
          status: 'rejected',
        },
      ];

      mockUseOutPassStore.mockReturnValue({
        outpasses: mockOutPasses,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByText('Sports event')).toBeTruthy();
      expect(screen.getByText('rejected')).toBeTruthy();
    });

    it('should handle multiple out-passes correctly', () => {
      const mockOutPasses = [
        {
          id: '1',
          student_id: 'STU-001',
          purpose: 'Medical appointment',
          status: 'approved',
        },
        {
          id: '2',
          student_id: 'STU-001',
          purpose: 'Family visit',
          status: 'pending',
        },
        {
          id: '3',
          student_id: 'STU-001',
          purpose: 'Sports event',
          status: 'rejected',
        },
      ];

      mockUseOutPassStore.mockReturnValue({
        outpasses: mockOutPasses,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByText('Medical appointment')).toBeTruthy();
      expect(screen.getByText('Family visit')).toBeTruthy();
      expect(screen.getByText('Sports event')).toBeTruthy();

      expect(screen.getByText('approved')).toBeTruthy();
      expect(screen.getByText('pending')).toBeTruthy();
      expect(screen.getByText('rejected')).toBeTruthy();
    });
  });

  describe('User Interactions', () => {
    it('should handle logout button press', () => {
      render(<OutPassListScreen />);

      fireEvent.press(screen.getByText('Logout'));

      expect(mockLogout).toHaveBeenCalledTimes(1);
    });

    it('should handle out-pass card press for navigation', () => {
      const mockOutPasses = [
        {
          id: '1',
          student_id: 'STU-001',
          purpose: 'Medical appointment',
          status: 'approved',
        },
      ];

      mockUseOutPassStore.mockReturnValue({
        outpasses: mockOutPasses,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      // Press on the out-pass card (Pressable component)
      const outPassCard = screen.getByText('Medical appointment').parent;
      fireEvent.press(outPassCard);

      expect(mockNavigate).toHaveBeenCalledWith('OutPassDetail', { id: '1' });
    });

    it('should handle pull-to-refresh', async () => {
      render(<OutPassListScreen />);

      const flatList = screen.getByTestId('outpass-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockFetchAll).toHaveBeenCalledTimes(2); // Initial + refresh
      });
    });
  });

  describe('Data Fetching', () => {
    it('should fetch out-passes on mount', () => {
      render(<OutPassListScreen />);

      expect(mockFetchAll).toHaveBeenCalledTimes(1);
    });

    it('should handle refresh correctly', async () => {
      render(<OutPassListScreen />);

      const flatList = screen.getByTestId('outpass-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockFetchAll).toHaveBeenCalledTimes(2);
      });
    });

    it('should handle multiple rapid refreshes', async () => {
      render(<OutPassListScreen />);

      const flatList = screen.getByTestId('outpass-list');

      // Rapid refresh calls
      for (let i = 0; i < 5; i++) {
        fireEvent(flatList, 'refresh');
      }

      await waitFor(() => {
        expect(mockFetchAll).toHaveBeenCalledTimes(6); // Initial + 5 refreshes
      });
    });
  });

  describe('Loading States', () => {
    it('should show loading indicator when loading', () => {
      mockUseOutPassStore.mockReturnValue({
        outpasses: [],
        loading: true,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByTestId('refresh-control')).toBeTruthy();
    });

    it('should show refreshing state during pull-to-refresh', async () => {
      render(<OutPassListScreen />);

      const flatList = screen.getByTestId('outpass-list');

      // Check initial state
      expect(flatList.props.refreshing).toBe(false);

      // Trigger refresh
      fireEvent(flatList, 'refresh');

      // During refresh, refreshing should be true
      await waitFor(() => {
        expect(mockFetchAll).toHaveBeenCalled();
      });
    });

    it('should disable interactions during loading', () => {
      mockUseOutPassStore.mockReturnValue({
        outpasses: [],
        loading: true,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      const logoutButton = screen.getByText('Logout');
      expect(logoutButton).toBeDisabled();
    });
  });

  describe('Empty States', () => {
    it('should display empty state when no out-passes', () => {
      render(<OutPassListScreen />);

      expect(screen.getByText('No out passes yet.')).toBeTruthy();
    });

    it('should not show empty state when out-passes exist', () => {
      const mockOutPasses = [
        {
          id: '1',
          student_id: 'STU-001',
          purpose: 'Medical appointment',
          status: 'approved',
        },
      ];

      mockUseOutPassStore.mockReturnValue({
        outpasses: mockOutPasses,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.queryByText('No out passes yet.')).toBeNull();
      expect(screen.getByText('Medical appointment')).toBeTruthy();
    });
  });

  describe('Sync Status', () => {
    it('should display sync banner when pending sync exists', () => {
      mockUseOutPassStore.mockReturnValue({
        outpasses: [],
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 5,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByText('Pending Sync: 5')).toBeTruthy();
    });

    it('should not display sync banner when no pending sync', () => {
      render(<OutPassListScreen />);

      expect(screen.queryByText(/Pending Sync/)).toBeNull();
    });

    it('should handle zero pending sync correctly', () => {
      mockUseOutPassStore.mockReturnValue({
        outpasses: [],
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.queryByText(/Pending Sync/)).toBeNull();
    });

    it('should handle large pending sync numbers', () => {
      mockUseOutPassStore.mockReturnValue({
        outpasses: [],
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 999,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByText('Pending Sync: 999')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('should display error message when error exists', () => {
      mockUseOutPassStore.mockReturnValue({
        outpasses: [],
        loading: false,
        error: 'Network connection failed',
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByText('Network connection failed')).toBeTruthy();
    });

    it('should handle fetch errors gracefully', () => {
      mockUseOutPassStore.mockReturnValue({
        outpasses: [],
        loading: false,
        error: null,
        fetchAll: jest.fn().mockRejectedValue(new Error('Network error')),
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByText('No out passes yet.')).toBeTruthy();
    });

    it('should clear error state correctly', () => {
      const { rerender } = render(<OutPassListScreen />);

      // Start with error
      mockUseOutPassStore.mockReturnValue({
        outpasses: [],
        loading: false,
        error: 'Some error',
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      rerender(<OutPassListScreen />);

      expect(screen.getByText('Some error')).toBeTruthy();

      // Clear error
      mockUseOutPassStore.mockReturnValue({
        outpasses: [],
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      rerender(<OutPassListScreen />);

      expect(screen.queryByText('Some error')).toBeNull();
      expect(screen.getByText('No out passes yet.')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('should have proper accessibility labels', () => {
      const mockOutPasses = [
        {
          id: '1',
          student_id: 'STU-001',
          purpose: 'Medical appointment',
          status: 'approved',
        },
      ];

      mockUseOutPassStore.mockReturnValue({
        outpasses: mockOutPasses,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByLabelText('Out Passes')).toBeTruthy();
      expect(screen.getByLabelText('Logout button')).toBeTruthy();
      expect(screen.getByLabelText('Medical appointment out-pass')).toBeTruthy();
    });

    it('should be keyboard navigable', () => {
      render(<OutPassListScreen />);

      const flatList = screen.getByTestId('outpass-list');
      expect(flatList).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should handle large out-pass lists efficiently', () => {
      const largeOutPassList = Array.from({ length: 100 }, (_, i) => ({
        id: String(i + 1),
        student_id: 'STU-001',
        purpose: `Out-pass ${i + 1}`,
        status: i % 3 === 0 ? 'approved' : i % 3 === 1 ? 'pending' : 'rejected',
        start_time: '2024-01-15T10:00:00Z',
        end_time: '2024-01-15T18:00:00Z',
      }));

      mockUseOutPassStore.mockReturnValue({
        outpasses: largeOutPassList,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      const startTime = Date.now();
      render(<OutPassListScreen />);
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(200); // Should render 100 out-passes quickly
    });

    it('should handle rapid refresh calls efficiently', async () => {
      render(<OutPassListScreen />);

      const flatList = screen.getByTestId('outpass-list');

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
    it('should handle out-passes with missing fields', () => {
      const incompleteOutPasses = [
        {
          id: '1',
          // Missing purpose, status, etc.
          student_id: 'STU-001',
        },
      ];

      mockUseOutPassStore.mockReturnValue({
        outpasses: incompleteOutPasses,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      // Should handle missing data gracefully
      expect(screen.getByText('Out Passes')).toBeTruthy();
    });

    it('should handle very long out-pass purposes', () => {
      const mockOutPasses = [
        {
          id: '1',
          student_id: 'STU-001',
          purpose: 'Very long out-pass purpose that exceeds normal length and might cause layout issues in the UI component',
          status: 'approved',
        },
      ];

      mockUseOutPassStore.mockReturnValue({
        outpasses: mockOutPasses,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByText('Very long out-pass purpose that exceeds normal length and might cause layout issues in the UI component')).toBeTruthy();
    });

    it('should handle special characters in out-pass data', () => {
      const mockOutPasses = [
        {
          id: '1',
          student_id: 'STU-001',
          purpose: 'Out-pass with émojis 🚀 and spëcial çharacters!',
          status: 'approved',
        },
      ];

      mockUseOutPassStore.mockReturnValue({
        outpasses: mockOutPasses,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByText('Out-pass with émojis 🚀 and spëcial çharacters!')).toBeTruthy();
    });

    it('should handle undefined or null out-pass data', () => {
      mockUseOutPassStore.mockReturnValue({
        outpasses: undefined as any,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      render(<OutPassListScreen />);

      expect(screen.getByText('No out passes yet.')).toBeTruthy();
    });
  });

  describe('Integration Tests', () => {
    it('should complete full out-pass list flow', async () => {
      const mockOutPasses = [
        {
          id: '1',
          student_id: 'STU-001',
          purpose: 'Medical appointment',
          status: 'approved',
        },
        {
          id: '2',
          student_id: 'STU-001',
          purpose: 'Family visit',
          status: 'pending',
        },
        {
          id: '3',
          student_id: 'STU-001',
          purpose: 'Sports event',
          status: 'rejected',
        },
      ];

      mockUseOutPassStore.mockReturnValue({
        outpasses: mockOutPasses,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 2,
      } as any);

      render(<OutPassListScreen />);

      // Verify all out-passes are displayed
      expect(screen.getByText('Medical appointment')).toBeTruthy();
      expect(screen.getByText('Family visit')).toBeTruthy();
      expect(screen.getByText('Sports event')).toBeTruthy();

      expect(screen.getByText('approved')).toBeTruthy();
      expect(screen.getByText('pending')).toBeTruthy();
      expect(screen.getByText('rejected')).toBeTruthy();

      // Verify sync banner
      expect(screen.getByText('Pending Sync: 2')).toBeTruthy();

      // Test logout functionality
      fireEvent.press(screen.getByText('Logout'));
      expect(mockLogout).toHaveBeenCalledTimes(1);

      // Test out-pass navigation
      const outPassCard = screen.getByText('Medical appointment').parent;
      fireEvent.press(outPassCard);
      expect(mockNavigate).toHaveBeenCalledWith('OutPassDetail', { id: '1' });

      // Test refresh functionality
      const flatList = screen.getByTestId('outpass-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockFetchAll).toHaveBeenCalledTimes(2);
      });
    });

    it('should handle empty to populated state transition', () => {
      const { rerender } = render(<OutPassListScreen />);

      // Initially empty
      expect(screen.getByText('No out passes yet.')).toBeTruthy();

      // Add data
      const mockOutPasses = [
        {
          id: '1',
          student_id: 'STU-001',
          purpose: 'Medical appointment',
          status: 'approved',
        },
      ];

      mockUseOutPassStore.mockReturnValue({
        outpasses: mockOutPasses,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      rerender(<OutPassListScreen />);

      // Should show data instead of empty state
      expect(screen.queryByText('No out passes yet.')).toBeNull();
      expect(screen.getByText('Medical appointment')).toBeTruthy();
    });

    it('should handle error to success state transition', () => {
      const { rerender } = render(<OutPassListScreen />);

      // Start with error
      mockUseOutPassStore.mockReturnValue({
        outpasses: [],
        loading: false,
        error: 'Network error',
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      rerender(<OutPassListScreen />);

      expect(screen.getByText('Network error')).toBeTruthy();

      // Transition to success
      const mockOutPasses = [
        {
          id: '1',
          student_id: 'STU-001',
          purpose: 'Medical appointment',
          status: 'approved',
        },
      ];

      mockUseOutPassStore.mockReturnValue({
        outpasses: mockOutPasses,
        loading: false,
        error: null,
        fetchAll: mockFetchAll,
        pendingSync: 0,
      } as any);

      rerender(<OutPassListScreen />);

      expect(screen.queryByText('Network error')).toBeNull();
      expect(screen.getByText('Medical appointment')).toBeTruthy();
    });
  });
});
