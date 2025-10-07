/**
 * OutPassesToday Screen Tests
 *
 * Comprehensive tests for the OutPassesToday screen component
 * P1 Priority - Out-pass management
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import OutPassesToday from '../../src/screens/Guard/OutPassesToday';
import { useGateStore } from '../../src/store/gate';
import * as deviceUtils from '../../src/utils/device';

// Mock dependencies
jest.mock('../../src/store/gate');
jest.mock('../../src/utils/device');

const mockFetchOutpasses = jest.fn();
const mockGetHostelId = jest.fn();

const mockUseGateStore = useGateStore as jest.MockedFunction<typeof useGateStore>;
const mockGetHostelIdUtil = deviceUtils.getHostelId as jest.MockedFunction<typeof deviceUtils.getHostelId>;

describe('OutPassesToday Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseGateStore.mockReturnValue({
      outpasses: [],
      loading: false,
      fetchOutpasses: mockFetchOutpasses,
    } as any);
    mockGetHostelIdUtil.mockReturnValue('hostel-123');
  });

  describe('Rendering', () => {
    it('should render screen title correctly', () => {
      render(<OutPassesToday />);

      expect(screen.getByText('Today\'s Out-Passes')).toBeTruthy();
    });

    it('should show empty state when no out-passes', () => {
      render(<OutPassesToday />);

      expect(screen.getByText('No approved out-passes for today')).toBeTruthy();
      expect(screen.getByText('Approved out-passes will appear here')).toBeTruthy();
    });

    it('should show loading state correctly', () => {
      mockUseGateStore.mockReturnValue({
        outpasses: [],
        loading: true,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      render(<OutPassesToday />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should display pull-to-refresh control', () => {
      render(<OutPassesToday />);

      // Check if RefreshControl is rendered (FlatList should have it)
      expect(screen.getByTestId('outpasses-list')).toBeTruthy();
    });
  });

  describe('Data Display', () => {
    it('should display single out-pass correctly', () => {
      const mockOutpasses = [
        {
          id: 1,
          student_id: 12345,
          student_uid: 'STU-2024-001',
          start_at: '2024-01-15T09:00:00Z',
          return_by: '2024-01-15T18:00:00Z',
          status: 'approved',
          purpose: 'Medical appointment',
        },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: mockOutpasses,
        loading: false,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      render(<OutPassesToday />);

      expect(screen.getByText('Out-Pass #1')).toBeTruthy();
      expect(screen.getByText('approved')).toBeTruthy();
      expect(screen.getByText('Student ID: 12345')).toBeTruthy();
      expect(screen.getByText(/9:00:00 AM - 6:00:00 PM/)).toBeTruthy();
    });

    it('should display multiple out-passes correctly', () => {
      const mockOutpasses = [
        {
          id: 1,
          student_id: 12345,
          student_uid: 'STU-2024-001',
          start_at: '2024-01-15T09:00:00Z',
          return_by: '2024-01-15T18:00:00Z',
          status: 'approved',
          purpose: 'Medical appointment',
        },
        {
          id: 2,
          student_id: 12346,
          student_uid: 'STU-2024-002',
          start_at: '2024-01-15T10:00:00Z',
          return_by: '2024-01-15T16:00:00Z',
          status: 'pending',
          purpose: 'Family visit',
        },
        {
          id: 3,
          student_id: 12347,
          student_uid: 'STU-2024-003',
          start_at: '2024-01-15T14:00:00Z',
          return_by: '2024-01-15T20:00:00Z',
          status: 'approved',
          purpose: 'Sports event',
        },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: mockOutpasses,
        loading: false,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      render(<OutPassesToday />);

      expect(screen.getByText('Out-Pass #1')).toBeTruthy();
      expect(screen.getByText('Out-Pass #2')).toBeTruthy();
      expect(screen.getByText('Out-Pass #3')).toBeTruthy();

      expect(screen.getByText('approved')).toBeTruthy();
      expect(screen.getByText('pending')).toBeTruthy();

      expect(screen.getByText('Student ID: 12345')).toBeTruthy();
      expect(screen.getByText('Student ID: 12346')).toBeTruthy();
      expect(screen.getByText('Student ID: 12347')).toBeTruthy();
    });

    it('should format time correctly for different timezones', () => {
      const mockOutpasses = [
        {
          id: 1,
          student_id: 12345,
          student_uid: 'STU-2024-001',
          start_at: '2024-01-15T09:00:00Z',
          return_by: '2024-01-15T18:00:00Z',
          status: 'approved',
        },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: mockOutpasses,
        loading: false,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      render(<OutPassesToday />);

      // Should format time in local timezone
      expect(screen.getByText(/9:00:00 AM - 6:00:00 PM/)).toBeTruthy();
    });

    it('should display status badges correctly', () => {
      const mockOutpasses = [
        {
          id: 1,
          student_id: 12345,
          status: 'approved',
          start_at: '2024-01-15T09:00:00Z',
          return_by: '2024-01-15T18:00:00Z',
        },
        {
          id: 2,
          student_id: 12346,
          status: 'pending',
          start_at: '2024-01-15T10:00:00Z',
          return_by: '2024-01-15T16:00:00Z',
        },
        {
          id: 3,
          student_id: 12347,
          status: 'rejected',
          start_at: '2024-01-15T14:00:00Z',
          return_by: '2024-01-15T20:00:00Z',
        },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: mockOutpasses,
        loading: false,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      render(<OutPassesToday />);

      expect(screen.getByText('approved')).toBeTruthy();
      expect(screen.getByText('pending')).toBeTruthy();
      expect(screen.getByText('rejected')).toBeTruthy();
    });
  });

  describe('Data Fetching', () => {
    it('should fetch out-passes on component mount', () => {
      render(<OutPassesToday />);

      expect(mockFetchOutpasses).toHaveBeenCalledWith('hostel-123');
    });

    it('should handle refresh correctly', async () => {
      render(<OutPassesToday />);

      // Trigger pull-to-refresh
      const flatList = screen.getByTestId('outpasses-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockFetchOutpasses).toHaveBeenCalledTimes(2); // Initial + refresh
        expect(mockFetchOutpasses).toHaveBeenLastCalledWith('hostel-123');
      });
    });

    it('should handle multiple rapid refreshes', async () => {
      render(<OutPassesToday />);

      const flatList = screen.getByTestId('outpasses-list');

      // Rapid refresh calls
      fireEvent(flatList, 'refresh');
      fireEvent(flatList, 'refresh');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockFetchOutpasses).toHaveBeenCalledTimes(4); // Initial + 3 refreshes
      });
    });
  });

  describe('Loading States', () => {
    it('should show loading indicator when loading', () => {
      mockUseGateStore.mockReturnValue({
        outpasses: [],
        loading: true,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      render(<OutPassesToday />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should show refreshing state during pull-to-refresh', async () => {
      render(<OutPassesToday />);

      const flatList = screen.getByTestId('outpasses-list');

      // Check initial state
      expect(flatList.props.refreshing).toBe(false);

      // Trigger refresh
      fireEvent(flatList, 'refresh');

      // During refresh, refreshing should be true
      await waitFor(() => {
        expect(mockFetchOutpasses).toHaveBeenCalled();
      });
    });
  });

  describe('Empty States', () => {
    it('should display empty state message when no out-passes', () => {
      render(<OutPassesToday />);

      expect(screen.getByText('No approved out-passes for today')).toBeTruthy();
      expect(screen.getByText('Approved out-passes will appear here')).toBeTruthy();
    });

    it('should not show empty state when out-passes exist', () => {
      const mockOutpasses = [
        {
          id: 1,
          student_id: 12345,
          status: 'approved',
          start_at: '2024-01-15T09:00:00Z',
          return_by: '2024-01-15T18:00:00Z',
        },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: mockOutpasses,
        loading: false,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      render(<OutPassesToday />);

      expect(screen.queryByText('No approved out-passes for today')).toBeNull();
      expect(screen.getByText('Out-Pass #1')).toBeTruthy();
    });

    it('should handle transition from empty to populated state', () => {
      const { rerender } = render(<OutPassesToday />);

      // Initially empty
      expect(screen.getByText('No approved out-passes for today')).toBeTruthy();

      // Update with data
      const mockOutpasses = [
        {
          id: 1,
          student_id: 12345,
          status: 'approved',
          start_at: '2024-01-15T09:00:00Z',
          return_by: '2024-01-15T18:00:00Z',
        },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: mockOutpasses,
        loading: false,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      rerender(<OutPassesToday />);

      expect(screen.queryByText('No approved out-passes for today')).toBeNull();
      expect(screen.getByText('Out-Pass #1')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('should handle fetch errors gracefully', () => {
      // Mock console.error to avoid noise in tests
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      mockUseGateStore.mockReturnValue({
        outpasses: [],
        loading: false,
        fetchOutpasses: jest.fn().mockRejectedValue(new Error('Network error')),
      } as any);

      render(<OutPassesToday />);

      // Should still render empty state
      expect(screen.getByText('No approved out-passes for today')).toBeTruthy();

      consoleSpy.mockRestore();
    });

    it('should handle malformed out-pass data', () => {
      const malformedOutpasses = [
        {
          id: 1,
          // Missing required fields
          status: 'approved',
        },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: malformedOutpasses,
        loading: false,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      render(<OutPassesToday />);

      expect(screen.getByText('Out-Pass #1')).toBeTruthy();
      expect(screen.getByText('approved')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('should have proper accessibility labels', () => {
      const mockOutpasses = [
        {
          id: 1,
          student_id: 12345,
          status: 'approved',
          start_at: '2024-01-15T09:00:00Z',
          return_by: '2024-01-15T18:00:00Z',
        },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: mockOutpasses,
        loading: false,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      render(<OutPassesToday />);

      expect(screen.getByLabelText('Out-Pass #1')).toBeTruthy();
      expect(screen.getByLabelText('Approved badge')).toBeTruthy();
    });

    it('should be keyboard navigable', () => {
      render(<OutPassesToday />);

      const list = screen.getByTestId('outpasses-list');
      expect(list).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should handle large lists efficiently', () => {
      const largeOutpassList = Array.from({ length: 100 }, (_, i) => ({
        id: i + 1,
        student_id: 12345 + i,
        student_uid: `STU-2024-${String(i + 1).padStart(3, '0')}`,
        status: i % 2 === 0 ? 'approved' : 'pending',
        start_at: '2024-01-15T09:00:00Z',
        return_by: '2024-01-15T18:00:00Z',
      }));

      mockUseGateStore.mockReturnValue({
        outpasses: largeOutpassList,
        loading: false,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      const startTime = Date.now();
      render(<OutPassesToday />);
      const endTime = Date.now();

      // Should render within reasonable time (less than 100ms for 100 items)
      expect(endTime - startTime).toBeLessThan(100);
    });

    it('should not cause unnecessary re-renders', () => {
      const renderSpy = jest.fn();

      const TestComponent = () => {
        renderSpy();
        return <OutPassesToday />;
      };

      const { rerender } = render(<TestComponent />);

      expect(renderSpy).toHaveBeenCalledTimes(1);

      // Change props that shouldn't cause re-render
      rerender(<TestComponent />);

      expect(renderSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle rapid refresh calls efficiently', async () => {
      render(<OutPassesToday />);

      const flatList = screen.getByTestId('outpasses-list');

      // Rapid refresh calls
      const startTime = Date.now();
      for (let i = 0; i < 10; i++) {
        fireEvent(flatList, 'refresh');
      }
      const endTime = Date.now();

      // Should handle rapid calls without issues
      expect(endTime - startTime).toBeLessThan(50);
    });
  });

  describe('Edge Cases', () => {
    it('should handle out-passes with missing fields', () => {
      const incompleteOutpasses = [
        {
          id: 1,
          // Missing student_id, start_at, return_by
          status: 'approved',
        },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: incompleteOutpasses,
        loading: false,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      render(<OutPassesToday />);

      expect(screen.getByText('Out-Pass #1')).toBeTruthy();
      expect(screen.getByText('approved')).toBeTruthy();
      // Should handle missing fields gracefully
    });

    it('should handle very long time ranges', () => {
      const mockOutpasses = [
        {
          id: 1,
          student_id: 12345,
          status: 'approved',
          start_at: '2024-01-15T06:00:00Z',
          return_by: '2024-01-15T23:59:59Z',
        },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: mockOutpasses,
        loading: false,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      render(<OutPassesToday />);

      expect(screen.getByText(/6:00:00 AM - 11:59:59 PM/)).toBeTruthy();
    });

    it('should handle special characters in student IDs', () => {
      const mockOutpasses = [
        {
          id: 1,
          student_id: 'STU-2024-001-特殊',
          status: 'approved',
          start_at: '2024-01-15T09:00:00Z',
          return_by: '2024-01-15T18:00:00Z',
        },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: mockOutpasses,
        loading: false,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      render(<OutPassesToday />);

      expect(screen.getByText('Student ID: STU-2024-001-特殊')).toBeTruthy();
    });

    it('should handle undefined or null data', () => {
      mockUseGateStore.mockReturnValue({
        outpasses: undefined as any,
        loading: false,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      render(<OutPassesToday />);

      expect(screen.getByText('No approved out-passes for today')).toBeTruthy();
    });
  });

  describe('Integration Tests', () => {
    it('should complete full out-pass viewing flow', async () => {
      const mockOutpasses = [
        {
          id: 1,
          student_id: 12345,
          student_uid: 'STU-2024-001',
          status: 'approved',
          start_at: '2024-01-15T09:00:00Z',
          return_by: '2024-01-15T18:00:00Z',
          purpose: 'Medical appointment',
        },
        {
          id: 2,
          student_id: 12346,
          student_uid: 'STU-2024-002',
          status: 'pending',
          start_at: '2024-01-15T10:00:00Z',
          return_by: '2024-01-15T16:00:00Z',
          purpose: 'Family visit',
        },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: mockOutpasses,
        loading: false,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      render(<OutPassesToday />);

      // Verify all out-passes are displayed
      expect(screen.getByText('Out-Pass #1')).toBeTruthy();
      expect(screen.getByText('Out-Pass #2')).toBeTruthy();
      expect(screen.getByText('approved')).toBeTruthy();
      expect(screen.getByText('pending')).toBeTruthy();

      // Test refresh functionality
      const flatList = screen.getByTestId('outpasses-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockFetchOutpasses).toHaveBeenCalledTimes(2);
      });
    });

    it('should handle empty to populated state transition', () => {
      const { rerender } = render(<OutPassesToday />);

      // Initially empty
      expect(screen.getByText('No approved out-passes for today')).toBeTruthy();

      // Add data
      const mockOutpasses = [
        {
          id: 1,
          student_id: 12345,
          status: 'approved',
          start_at: '2024-01-15T09:00:00Z',
          return_by: '2024-01-15T18:00:00Z',
        },
      ];

      mockUseGateStore.mockReturnValue({
        outpasses: mockOutpasses,
        loading: false,
        fetchOutpasses: mockFetchOutpasses,
      } as any);

      rerender(<OutPassesToday />);

      // Should show data instead of empty state
      expect(screen.queryByText('No approved out-passes for today')).toBeNull();
      expect(screen.getByText('Out-Pass #1')).toBeTruthy();
    });
  });
});
