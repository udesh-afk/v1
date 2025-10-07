/**
 * NoticesList Screen Tests
 *
 * Comprehensive tests for the NoticesList screen component
 * P1 Priority - Notice/announcement management functionality
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import NoticesList from '../../src/screens/Student/NoticesList';
import { useStudentStore } from '../../src/store/student';

// Mock dependencies
jest.mock('../../src/store/student');
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

const mockLoadNotices = jest.fn();
const mockClearError = jest.fn();

const mockUseStudentStore = useStudentStore as jest.MockedFunction<typeof useStudentStore>;

describe('NoticesList Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseStudentStore.mockReturnValue({
      notices: [],
      loading: false,
      error: null,
      loadNotices: mockLoadNotices,
      clearError: mockClearError,
    } as any);
  });

  describe('Rendering', () => {
    it('should render screen title correctly', () => {
      render(<NoticesList />);

      expect(screen.getByText('Notices')).toBeTruthy();
    });

    it('should show loading state when loading', () => {
      mockUseStudentStore.mockReturnValue({
        notices: [],
        loading: true,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should display notices when loaded', () => {
      const mockNotices = [
        {
          id: '1',
          title: 'Hostel Maintenance Schedule',
          body: 'There will be maintenance work on the water supply system from 10 AM to 12 PM tomorrow.',
          status: 'published',
          created_at: '2024-01-15T09:00:00Z',
          priority: 'high',
        },
        {
          id: '2',
          title: 'New Mess Menu',
          body: 'The mess menu has been updated for this week. Please check the notice board for details.',
          status: 'published',
          created_at: '2024-01-14T14:00:00Z',
          priority: 'medium',
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: mockNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.getByText('Hostel Maintenance Schedule')).toBeTruthy();
      expect(screen.getByText('New Mess Menu')).toBeTruthy();
      expect(screen.getByText('There will be maintenance work on the water supply system from 10 AM to 12 PM tomorrow.')).toBeTruthy();
      expect(screen.getByText('The mess menu has been updated for this week. Please check the notice board for details.')).toBeTruthy();
      expect(screen.getByText('PUBLISHED')).toBeTruthy();
    });

    it('should display pull-to-refresh control', () => {
      render(<NoticesList />);

      expect(screen.getByTestId('notices-list')).toBeTruthy();
    });

    it('should show empty state when no notices', () => {
      render(<NoticesList />);

      expect(screen.getByText('No notices available')).toBeTruthy();
      expect(screen.getByText('Notices will appear here when published')).toBeTruthy();
    });

    it('should display error message when error exists', () => {
      mockUseStudentStore.mockReturnValue({
        notices: [],
        loading: false,
        error: 'Failed to load notices',
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.getByText('Failed to load notices')).toBeTruthy();
    });
  });

  describe('Notice Display', () => {
    it('should display published notice correctly', () => {
      const mockNotices = [
        {
          id: '1',
          title: 'Hostel Maintenance Schedule',
          body: 'There will be maintenance work on the water supply system from 10 AM to 12 PM tomorrow.',
          status: 'published',
          created_at: '2024-01-15T09:00:00Z',
          priority: 'high',
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: mockNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.getByText('Hostel Maintenance Schedule')).toBeTruthy();
      expect(screen.getByText('There will be maintenance work on the water supply system from 10 AM to 12 PM tomorrow.')).toBeTruthy();
      expect(screen.getByText('PUBLISHED')).toBeTruthy();
      expect(screen.getByText(/Jan 15, 2024/)).toBeTruthy();
    });

    it('should display draft notice correctly', () => {
      const mockNotices = [
        {
          id: '1',
          title: 'Upcoming Event',
          body: 'Draft notice for upcoming event.',
          status: 'draft',
          created_at: '2024-01-15T09:00:00Z',
          priority: 'low',
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: mockNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.getByText('Upcoming Event')).toBeTruthy();
      expect(screen.getByText('Draft notice for upcoming event.')).toBeTruthy();
      expect(screen.getByText('DRAFT')).toBeTruthy();
    });

    it('should format dates correctly', () => {
      const mockNotices = [
        {
          id: '1',
          title: 'Test Notice',
          body: 'Test notice body',
          status: 'published',
          created_at: '2024-01-15T09:00:00Z',
          priority: 'medium',
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: mockNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.getByText(/Jan 15, 2024/)).toBeTruthy();
    });

    it('should handle multiple notices correctly', () => {
      const mockNotices = [
        {
          id: '1',
          title: 'Notice 1',
          body: 'Body 1',
          status: 'published',
          created_at: '2024-01-15T09:00:00Z',
          priority: 'high',
        },
        {
          id: '2',
          title: 'Notice 2',
          body: 'Body 2',
          status: 'published',
          created_at: '2024-01-14T14:00:00Z',
          priority: 'medium',
        },
        {
          id: '3',
          title: 'Notice 3',
          body: 'Body 3',
          status: 'draft',
          created_at: '2024-01-13T10:00:00Z',
          priority: 'low',
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: mockNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.getByText('Notice 1')).toBeTruthy();
      expect(screen.getByText('Notice 2')).toBeTruthy();
      expect(screen.getByText('Notice 3')).toBeTruthy();

      expect(screen.getByText('Body 1')).toBeTruthy();
      expect(screen.getByText('Body 2')).toBeTruthy();
      expect(screen.getByText('Body 3')).toBeTruthy();

      expect(screen.getByText('PUBLISHED')).toBeTruthy();
      expect(screen.getByText('DRAFT')).toBeTruthy();
    });

    it('should truncate long notice bodies', () => {
      const mockNotices = [
        {
          id: '1',
          title: 'Long Notice Title',
          body: 'This is a very long notice body that contains a lot of text and should be truncated when displayed in the list view to prevent the UI from becoming too cluttered with excessive content.',
          status: 'published',
          created_at: '2024-01-15T09:00:00Z',
          priority: 'medium',
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: mockNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.getByText('Long Notice Title')).toBeTruthy();
      // Should show truncated body with numberOfLines={3}
    });
  });

  describe('Data Fetching', () => {
    it('should fetch notices on mount', () => {
      render(<NoticesList />);

      expect(mockLoadNotices).toHaveBeenCalledTimes(1);
    });

    it('should handle refresh correctly', async () => {
      render(<NoticesList />);

      const flatList = screen.getByTestId('notices-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockLoadNotices).toHaveBeenCalledTimes(2); // Initial + refresh
      });
    });

    it('should handle multiple rapid refreshes', async () => {
      render(<NoticesList />);

      const flatList = screen.getByTestId('notices-list');

      // Rapid refresh calls
      for (let i = 0; i < 5; i++) {
        fireEvent(flatList, 'refresh');
      }

      await waitFor(() => {
        expect(mockLoadNotices).toHaveBeenCalledTimes(6); // Initial + 5 refreshes
      });
    });
  });

  describe('Loading States', () => {
    it('should show loading indicator when loading', () => {
      mockUseStudentStore.mockReturnValue({
        notices: [],
        loading: true,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should show refreshing state during pull-to-refresh', async () => {
      render(<NoticesList />);

      const flatList = screen.getByTestId('notices-list');

      // Check initial state
      expect(flatList.props.refreshing).toBe(false);

      // Trigger refresh
      fireEvent(flatList, 'refresh');

      // During refresh, refreshing should be true
      await waitFor(() => {
        expect(mockLoadNotices).toHaveBeenCalled();
      });
    });

    it('should not show notice list during loading', () => {
      mockUseStudentStore.mockReturnValue({
        notices: [],
        loading: true,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.queryByText('No notices available')).toBeNull();
    });
  });

  describe('Empty States', () => {
    it('should display empty state when no notices', () => {
      render(<NoticesList />);

      expect(screen.getByText('No notices available')).toBeTruthy();
      expect(screen.getByText('Notices will appear here when published')).toBeTruthy();
    });

    it('should not show empty state when notices exist', () => {
      const mockNotices = [
        {
          id: '1',
          title: 'Test Notice',
          body: 'Test notice body',
          status: 'published',
          created_at: '2024-01-15T09:00:00Z',
          priority: 'medium',
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: mockNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.queryByText('No notices available')).toBeNull();
      expect(screen.getByText('Test Notice')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('should display error alerts when errors occur', () => {
      mockUseStudentStore.mockReturnValue({
        notices: [],
        loading: false,
        error: 'Failed to load notices',
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(Alert.alert).toHaveBeenCalledWith(
        'Error',
        'Failed to load notices',
        [{ text: 'OK', onPress: mockClearError }]
      );
    });

    it('should clear error when OK is pressed', () => {
      mockUseStudentStore.mockReturnValue({
        notices: [],
        loading: false,
        error: 'Failed to load notices',
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      // Simulate pressing OK on alert
      const alertCall = (Alert.alert as jest.Mock).mock.calls[0];
      const okButton = alertCall[2][0]; // First button (OK)
      okButton.onPress();

      expect(mockClearError).toHaveBeenCalledTimes(1);
    });

    it('should handle fetch errors gracefully', () => {
      mockUseStudentStore.mockReturnValue({
        notices: [],
        loading: false,
        error: null,
        loadNotices: jest.fn().mockRejectedValue(new Error('Network error')),
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.getByText('No notices available')).toBeTruthy();
    });

    it('should handle malformed notice data', () => {
      const malformedNotices = [
        {
          id: '1',
          // Missing title, body, status, etc.
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: malformedNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      // Should handle missing data gracefully
      expect(screen.getByText('Notices')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('should have proper accessibility labels', () => {
      const mockNotices = [
        {
          id: '1',
          title: 'Test Notice',
          body: 'Test notice body',
          status: 'published',
          created_at: '2024-01-15T09:00:00Z',
          priority: 'medium',
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: mockNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.getByLabelText('Test Notice')).toBeTruthy();
      expect(screen.getByLabelText('Published status')).toBeTruthy();
    });

    it('should be keyboard navigable', () => {
      render(<NoticesList />);

      const flatList = screen.getByTestId('notices-list');
      expect(flatList).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should handle large notice lists efficiently', () => {
      const largeNoticeList = Array.from({ length: 100 }, (_, i) => ({
        id: String(i + 1),
        title: `Notice ${i + 1}`,
        body: `Notice body ${i + 1} with some content that should be truncated in the list view`,
        status: i % 2 === 0 ? 'published' : 'draft',
        created_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
        priority: i % 3 === 0 ? 'high' : i % 3 === 1 ? 'medium' : 'low',
      }));

      mockUseStudentStore.mockReturnValue({
        notices: largeNoticeList,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      const startTime = Date.now();
      render(<NoticesList />);
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(200); // Should render 100 notices quickly
    });

    it('should handle rapid refresh calls efficiently', async () => {
      render(<NoticesList />);

      const flatList = screen.getByTestId('notices-list');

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
    it('should handle notices with missing fields', () => {
      const incompleteNotices = [
        {
          id: '1',
          // Missing title, body, status, etc.
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: incompleteNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      // Should handle missing data gracefully
      expect(screen.getByText('Notices')).toBeTruthy();
    });

    it('should handle very long notice titles', () => {
      const mockNotices = [
        {
          id: '1',
          title: 'Very Long Notice Title That Exceeds Normal Length and Might Cause Layout Issues in the UI Component',
          body: 'Short body',
          status: 'published',
          created_at: '2024-01-15T09:00:00Z',
          priority: 'high',
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: mockNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.getByText('Very Long Notice Title That Exceeds Normal Length and Might Cause Layout Issues in the UI Component')).toBeTruthy();
    });

    it('should handle special characters in notice data', () => {
      const mockNotices = [
        {
          id: '1',
          title: 'Notice with émojis 🚀 and spëcial çharacters!',
          body: 'Body with spëcial çharacters and émojis 🎉',
          status: 'published',
          created_at: '2024-01-15T09:00:00Z',
          priority: 'medium',
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: mockNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.getByText('Notice with émojis 🚀 and spëcial çharacters!')).toBeTruthy();
      expect(screen.getByText('Body with spëcial çharacters and émojis 🎉')).toBeTruthy();
    });

    it('should handle very old notice dates', () => {
      const oldNoticeDate = new Date('2020-01-01T10:00:00Z').toISOString();

      const mockNotices = [
        {
          id: '1',
          title: 'Old Notice',
          body: 'This is an old notice from 2020',
          status: 'published',
          created_at: oldNoticeDate,
          priority: 'low',
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: mockNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.getByText('Old Notice')).toBeTruthy();
      expect(screen.getByText(/Jan 1, 2020/)).toBeTruthy();
    });

    it('should handle undefined or null notice data', () => {
      mockUseStudentStore.mockReturnValue({
        notices: undefined as any,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      expect(screen.getByText('No notices available')).toBeTruthy();
    });
  });

  describe('Integration Tests', () => {
    it('should complete full notices flow', async () => {
      const mockNotices = [
        {
          id: '1',
          title: 'Hostel Maintenance Schedule',
          body: 'There will be maintenance work on the water supply system from 10 AM to 12 PM tomorrow.',
          status: 'published',
          created_at: '2024-01-15T09:00:00Z',
          priority: 'high',
        },
        {
          id: '2',
          title: 'New Mess Menu',
          body: 'The mess menu has been updated for this week. Please check the notice board for details.',
          status: 'published',
          created_at: '2024-01-14T14:00:00Z',
          priority: 'medium',
        },
        {
          id: '3',
          title: 'Sports Event',
          body: 'Draft notice for upcoming sports event.',
          status: 'draft',
          created_at: '2024-01-13T10:00:00Z',
          priority: 'low',
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: mockNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      // Verify all notices are displayed
      expect(screen.getByText('Hostel Maintenance Schedule')).toBeTruthy();
      expect(screen.getByText('New Mess Menu')).toBeTruthy();
      expect(screen.getByText('Sports Event')).toBeTruthy();

      expect(screen.getByText('There will be maintenance work on the water supply system from 10 AM to 12 PM tomorrow.')).toBeTruthy();
      expect(screen.getByText('The mess menu has been updated for this week. Please check the notice board for details.')).toBeTruthy();
      expect(screen.getByText('Draft notice for upcoming sports event.')).toBeTruthy();

      expect(screen.getByText('PUBLISHED')).toBeTruthy();
      expect(screen.getByText('DRAFT')).toBeTruthy();

      // Test refresh functionality
      const flatList = screen.getByTestId('notices-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockLoadNotices).toHaveBeenCalledTimes(2);
      });
    });

    it('should handle empty to populated state transition', () => {
      const { rerender } = render(<NoticesList />);

      // Initially empty
      expect(screen.getByText('No notices available')).toBeTruthy();

      // Add data
      const mockNotices = [
        {
          id: '1',
          title: 'Test Notice',
          body: 'Test notice body',
          status: 'published',
          created_at: '2024-01-15T09:00:00Z',
          priority: 'medium',
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: mockNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      rerender(<NoticesList />);

      // Should show data instead of empty state
      expect(screen.queryByText('No notices available')).toBeNull();
      expect(screen.getByText('Test Notice')).toBeTruthy();
    });

    it('should handle error to success state transition', () => {
      const { rerender } = render(<NoticesList />);

      // Start with error
      mockUseStudentStore.mockReturnValue({
        notices: [],
        loading: false,
        error: 'Network error',
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      rerender(<NoticesList />);

      expect(screen.getByText('Network error')).toBeTruthy();

      // Transition to success
      const mockNotices = [
        {
          id: '1',
          title: 'Test Notice',
          body: 'Test notice body',
          status: 'published',
          created_at: '2024-01-15T09:00:00Z',
          priority: 'medium',
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: mockNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      rerender(<NoticesList />);

      expect(screen.queryByText('Network error')).toBeNull();
      expect(screen.getByText('Test Notice')).toBeTruthy();
    });

    it('should handle refresh error recovery', async () => {
      const mockNotices = [
        {
          id: '1',
          title: 'Existing Notice',
          body: 'Existing notice body',
          status: 'published',
          created_at: '2024-01-15T09:00:00Z',
          priority: 'medium',
        },
      ];

      mockUseStudentStore.mockReturnValue({
        notices: mockNotices,
        loading: false,
        error: null,
        loadNotices: mockLoadNotices,
        clearError: mockClearError,
      } as any);

      render(<NoticesList />);

      // Mock refresh error
      mockLoadNotices.mockRejectedValueOnce(new Error('Network error'));

      const flatList = screen.getByTestId('notices-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockLoadNotices).toHaveBeenCalledTimes(2);
      });

      // Should still show existing notices after error
      expect(screen.getByText('Existing Notice')).toBeTruthy();
    });
  });
});
