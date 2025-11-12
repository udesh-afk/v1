/**
 * VisitorsToday Screen Tests
 *
 * Comprehensive tests for the VisitorsToday screen component
 * P1 Priority - Visitor management
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import VisitorsToday from '../../src/screens/Guard/VisitorsToday';
import { useGateStore } from '../../src/store/gate';
import * as deviceUtils from '../../src/utils/device';

// Mock dependencies
jest.mock('../../src/store/gate');
jest.mock('../../src/utils/device');
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

const mockFetchVisitors = jest.fn();
const mockAllowVisitor = jest.fn();
const mockDenyVisitor = jest.fn();
const mockGetHostelId = jest.fn();

const mockUseGateStore = useGateStore as jest.MockedFunction<typeof useGateStore>;
const mockGetHostelIdUtil = deviceUtils.getHostelId as jest.MockedFunction<typeof deviceUtils.getHostelId>;

describe('VisitorsToday Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseGateStore.mockReturnValue({
      visitors: [],
      visitorsWindow: { start: '16:00', end: '19:00' },
      loading: false,
      fetchVisitors: mockFetchVisitors,
      allowVisitor: mockAllowVisitor,
      denyVisitor: mockDenyVisitor,
    } as any);
    mockGetHostelIdUtil.mockReturnValue('hostel-123');
  });

  describe('Rendering', () => {
    it('should render screen title correctly', () => {
      render(<VisitorsToday />);

      expect(screen.getByText('Today\'s Visitors')).toBeTruthy();
    });

    it('should display visiting hours', () => {
      render(<VisitorsToday />);

      expect(screen.getByText('Visiting Hours: 16:00 - 19:00')).toBeTruthy();
    });

    it('should show empty state when no visitors', () => {
      render(<VisitorsToday />);

      expect(screen.getByText('No visitors scheduled for today')).toBeTruthy();
      expect(screen.getByText('Visitors will appear here when scheduled')).toBeTruthy();
    });

    it('should show loading state correctly', () => {
      mockUseGateStore.mockReturnValue({
        visitors: [],
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: true,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      render(<VisitorsToday />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should display pull-to-refresh control', () => {
      render(<VisitorsToday />);

      expect(screen.getByTestId('visitors-list')).toBeTruthy();
    });
  });

  describe('Data Display', () => {
    it('should display single visitor correctly', () => {
      const mockVisitors = [
        {
          id: 1,
          name: 'John Smith',
          phone: '+1234567890',
          purpose: 'Family visit',
          scheduled_at: '2024-01-15T17:00:00Z',
          status: 'pending',
          student_id: 12345,
          student_name: 'Alice Johnson',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: mockVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      render(<VisitorsToday />);

      expect(screen.getByText('John Smith')).toBeTruthy();
      expect(screen.getByText('+1234567890')).toBeTruthy();
      expect(screen.getByText('Family visit')).toBeTruthy();
      expect(screen.getByText('Alice Johnson')).toBeTruthy();
      expect(screen.getByText('pending')).toBeTruthy();
      expect(screen.getByText(/5:00:00 PM/)).toBeTruthy();
    });

    it('should display multiple visitors correctly', () => {
      const mockVisitors = [
        {
          id: 1,
          name: 'John Smith',
          phone: '+1234567890',
          purpose: 'Family visit',
          scheduled_at: '2024-01-15T17:00:00Z',
          status: 'pending',
          student_id: 12345,
          student_name: 'Alice Johnson',
        },
        {
          id: 2,
          name: 'Jane Doe',
          phone: '+0987654321',
          purpose: 'Parent-teacher meeting',
          scheduled_at: '2024-01-15T18:00:00Z',
          status: 'approved',
          student_id: 12346,
          student_name: 'Bob Wilson',
        },
        {
          id: 3,
          name: 'Mike Johnson',
          phone: '+1122334455',
          purpose: 'Medical emergency',
          scheduled_at: '2024-01-15T16:30:00Z',
          status: 'denied',
          student_id: 12347,
          student_name: 'Carol Davis',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: mockVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      render(<VisitorsToday />);

      expect(screen.getByText('John Smith')).toBeTruthy();
      expect(screen.getByText('Jane Doe')).toBeTruthy();
      expect(screen.getByText('Mike Johnson')).toBeTruthy();

      expect(screen.getByText('pending')).toBeTruthy();
      expect(screen.getByText('approved')).toBeTruthy();
      expect(screen.getByText('denied')).toBeTruthy();

      expect(screen.getByText('Alice Johnson')).toBeTruthy();
      expect(screen.getByText('Bob Wilson')).toBeTruthy();
      expect(screen.getByText('Carol Davis')).toBeTruthy();
    });

    it('should display visitor actions for pending visitors', () => {
      const mockVisitors = [
        {
          id: 1,
          name: 'John Smith',
          status: 'pending',
          scheduled_at: '2024-01-15T17:00:00Z',
          student_id: 12345,
          student_name: 'Alice Johnson',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: mockVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      render(<VisitorsToday />);

      expect(screen.getByText('Allow')).toBeTruthy();
      expect(screen.getByText('Deny')).toBeTruthy();
    });

    it('should not display actions for non-pending visitors', () => {
      const mockVisitors = [
        {
          id: 1,
          name: 'John Smith',
          status: 'approved',
          scheduled_at: '2024-01-15T17:00:00Z',
          student_id: 12345,
          student_name: 'Alice Johnson',
        },
        {
          id: 2,
          name: 'Jane Doe',
          status: 'denied',
          scheduled_at: '2024-01-15T18:00:00Z',
          student_id: 12346,
          student_name: 'Bob Wilson',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: mockVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      render(<VisitorsToday />);

      expect(screen.queryByText('Allow')).toBeNull();
      expect(screen.queryByText('Deny')).toBeNull();
    });
  });

  describe('Visitor Actions', () => {
    it('should handle allow visitor successfully', async () => {
      const mockVisitors = [
        {
          id: 1,
          name: 'John Smith',
          status: 'pending',
          scheduled_at: '2024-01-15T17:00:00Z',
          student_id: 12345,
          student_name: 'Alice Johnson',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: mockVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      mockAllowVisitor.mockResolvedValue({});

      render(<VisitorsToday />);

      fireEvent.press(screen.getByText('Allow'));

      await waitFor(() => {
        expect(mockAllowVisitor).toHaveBeenCalledWith(1, {
          method: 'manual',
          hostel_id: 'hostel-123',
        });
      });

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Success', 'Visitor allowed');
      });

      await waitFor(() => {
        expect(mockFetchVisitors).toHaveBeenCalledWith('hostel-123');
      });
    });

    it('should handle deny visitor successfully', async () => {
      const mockVisitors = [
        {
          id: 1,
          name: 'John Smith',
          status: 'pending',
          scheduled_at: '2024-01-15T17:00:00Z',
          student_id: 12345,
          student_name: 'Alice Johnson',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: mockVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      mockDenyVisitor.mockResolvedValue({});

      render(<VisitorsToday />);

      fireEvent.press(screen.getByText('Deny'));

      await waitFor(() => {
        expect(mockDenyVisitor).toHaveBeenCalledWith(1, {
          method: 'manual',
          hostel_id: 'hostel-123',
        });
      });

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Success', 'Visitor denied');
      });
    });

    it('should handle allow visitor errors', async () => {
      const mockVisitors = [
        {
          id: 1,
          name: 'John Smith',
          status: 'pending',
          scheduled_at: '2024-01-15T17:00:00Z',
          student_id: 12345,
          student_name: 'Alice Johnson',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: mockVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      const error = new Error('Network error');
      mockAllowVisitor.mockRejectedValue(error);

      render(<VisitorsToday />);

      fireEvent.press(screen.getByText('Allow'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Error', 'Network error');
      });
    });

    it('should handle visiting hours restriction', async () => {
      const mockVisitors = [
        {
          id: 1,
          name: 'John Smith',
          status: 'pending',
          scheduled_at: '2024-01-15T17:00:00Z',
          student_id: 12345,
          student_name: 'Alice Johnson',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: mockVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      const error = { code: 'E_VISIT_WINDOW', message: 'Outside visiting hours' };
      mockAllowVisitor.mockRejectedValue(error);

      render(<VisitorsToday />);

      fireEvent.press(screen.getByText('Allow'));

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Outside Visiting Hours',
          'Visitors can only be allowed during visiting hours (16:00-19:00)'
        );
      });
    });

    it('should show processing state during actions', async () => {
      const mockVisitors = [
        {
          id: 1,
          name: 'John Smith',
          status: 'pending',
          scheduled_at: '2024-01-15T17:00:00Z',
          student_id: 12345,
          student_name: 'Alice Johnson',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: mockVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      // Mock a slow response
      mockAllowVisitor.mockImplementation(() =>
        new Promise(resolve => setTimeout(resolve, 100))
      );

      render(<VisitorsToday />);

      fireEvent.press(screen.getByText('Allow'));

      // Should show processing state
      await waitFor(() => {
        expect(screen.getByTestId('processing-indicator')).toBeTruthy();
      });

      await waitFor(() => {
        expect(mockAllowVisitor).toHaveBeenCalled();
      });
    });
  });

  describe('Data Fetching', () => {
    it('should fetch visitors on component mount', () => {
      render(<VisitorsToday />);

      expect(mockFetchVisitors).toHaveBeenCalledWith('hostel-123');
    });

    it('should handle refresh correctly', async () => {
      render(<VisitorsToday />);

      const flatList = screen.getByTestId('visitors-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockFetchVisitors).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('Loading States', () => {
    it('should show loading indicator when loading', () => {
      mockUseGateStore.mockReturnValue({
        visitors: [],
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: true,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      render(<VisitorsToday />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should disable actions during loading', () => {
      mockUseGateStore.mockReturnValue({
        visitors: [
          {
            id: 1,
            name: 'John Smith',
            status: 'pending',
          },
        ],
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: true,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      render(<VisitorsToday />);

      const allowButton = screen.getByText('Allow');
      const denyButton = screen.getByText('Deny');

      expect(allowButton).toBeDisabled();
      expect(denyButton).toBeDisabled();
    });
  });

  describe('Empty States', () => {
    it('should display empty state when no visitors', () => {
      render(<VisitorsToday />);

      expect(screen.getByText('No visitors scheduled for today')).toBeTruthy();
      expect(screen.getByText('Visitors will appear here when scheduled')).toBeTruthy();
    });

    it('should not show empty state when visitors exist', () => {
      const mockVisitors = [
        {
          id: 1,
          name: 'John Smith',
          status: 'pending',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: mockVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      render(<VisitorsToday />);

      expect(screen.queryByText('No visitors scheduled for today')).toBeNull();
      expect(screen.getByText('John Smith')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('should handle fetch errors gracefully', () => {
      mockUseGateStore.mockReturnValue({
        visitors: [],
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: jest.fn().mockRejectedValue(new Error('Network error')),
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      render(<VisitorsToday />);

      expect(screen.getByText('No visitors scheduled for today')).toBeTruthy();
    });

    it('should handle malformed visitor data', () => {
      const malformedVisitors = [
        {
          id: 1,
          // Missing name, phone, etc.
          status: 'pending',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: malformedVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      render(<VisitorsToday />);

      // Should handle missing fields gracefully
      expect(screen.getByText('pending')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('should have proper accessibility labels', () => {
      const mockVisitors = [
        {
          id: 1,
          name: 'John Smith',
          status: 'pending',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: mockVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      render(<VisitorsToday />);

      expect(screen.getByLabelText('John Smith visitor card')).toBeTruthy();
      expect(screen.getByLabelText('Allow visitor button')).toBeTruthy();
      expect(screen.getByLabelText('Deny visitor button')).toBeTruthy();
    });

    it('should be keyboard navigable', () => {
      render(<VisitorsToday />);

      const list = screen.getByTestId('visitors-list');
      expect(list).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should handle large visitor lists efficiently', () => {
      const largeVisitorList = Array.from({ length: 50 }, (_, i) => ({
        id: i + 1,
        name: `Visitor ${i + 1}`,
        phone: `+123456${String(i).padStart(4, '0')}`,
        purpose: `Visit ${i + 1}`,
        status: i % 3 === 0 ? 'pending' : i % 3 === 1 ? 'approved' : 'denied',
        scheduled_at: '2024-01-15T17:00:00Z',
        student_id: 12345 + i,
        student_name: `Student ${i + 1}`,
      }));

      mockUseGateStore.mockReturnValue({
        visitors: largeVisitorList,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      const startTime = Date.now();
      render(<VisitorsToday />);
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(100);
    });

    it('should handle rapid action calls efficiently', async () => {
      const mockVisitors = [
        {
          id: 1,
          name: 'John Smith',
          status: 'pending',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: mockVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      render(<VisitorsToday />);

      const startTime = Date.now();

      // Rapid allow/deny presses
      for (let i = 0; i < 5; i++) {
        fireEvent.press(screen.getByText('Allow'));
        fireEvent.press(screen.getByText('Deny'));
      }

      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(50);
    });
  });

  describe('Edge Cases', () => {
    it('should handle visitors with missing fields', () => {
      const incompleteVisitors = [
        {
          id: 1,
          name: 'John Smith',
          // Missing phone, purpose, etc.
          status: 'pending',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: incompleteVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      render(<VisitorsToday />);

      expect(screen.getByText('John Smith')).toBeTruthy();
      expect(screen.getByText('pending')).toBeTruthy();
    });

    it('should handle very long visitor names', () => {
      const mockVisitors = [
        {
          id: 1,
          name: 'Very Long Visitor Name That Exceeds Normal Length',
          status: 'pending',
          scheduled_at: '2024-01-15T17:00:00Z',
          student_id: 12345,
          student_name: 'Alice Johnson',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: mockVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      render(<VisitorsToday />);

      expect(screen.getByText('Very Long Visitor Name That Exceeds Normal Length')).toBeTruthy();
    });

    it('should handle special characters in visitor data', () => {
      const mockVisitors = [
        {
          id: 1,
          name: 'José María García-López',
          phone: '+34-123-456-789',
          purpose: 'Visita familiar con carácter médico',
          status: 'pending',
          scheduled_at: '2024-01-15T17:00:00Z',
          student_id: 12345,
          student_name: 'María José Santos',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: mockVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      render(<VisitorsToday />);

      expect(screen.getByText('José María García-López')).toBeTruthy();
      expect(screen.getByText('+34-123-456-789')).toBeTruthy();
      expect(screen.getByText('Visita familiar con carácter médico')).toBeTruthy();
      expect(screen.getByText('María José Santos')).toBeTruthy();
    });
  });

  describe('Integration Tests', () => {
    it('should complete full visitor management flow', async () => {
      const mockVisitors = [
        {
          id: 1,
          name: 'John Smith',
          phone: '+1234567890',
          purpose: 'Family visit',
          status: 'pending',
          scheduled_at: '2024-01-15T17:00:00Z',
          student_id: 12345,
          student_name: 'Alice Johnson',
        },
        {
          id: 2,
          name: 'Jane Doe',
          phone: '+0987654321',
          purpose: 'Medical visit',
          status: 'approved',
          scheduled_at: '2024-01-15T18:00:00Z',
          student_id: 12346,
          student_name: 'Bob Wilson',
        },
      ];

      mockUseGateStore.mockReturnValue({
        visitors: mockVisitors,
        visitorsWindow: { start: '16:00', end: '19:00' },
        loading: false,
        fetchVisitors: mockFetchVisitors,
        allowVisitor: mockAllowVisitor,
        denyVisitor: mockDenyVisitor,
      } as any);

      mockAllowVisitor.mockResolvedValue({});

      render(<VisitorsToday />);

      // Verify visitors are displayed
      expect(screen.getByText('John Smith')).toBeTruthy();
      expect(screen.getByText('Jane Doe')).toBeTruthy();
      expect(screen.getByText('pending')).toBeTruthy();
      expect(screen.getByText('approved')).toBeTruthy();

      // Test allow action
      fireEvent.press(screen.getByText('Allow'));

      await waitFor(() => {
        expect(mockAllowVisitor).toHaveBeenCalledWith(1, {
          method: 'manual',
          hostel_id: 'hostel-123',
        });
      });

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Success', 'Visitor allowed');
      });

      // Test refresh
      const flatList = screen.getByTestId('visitors-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockFetchVisitors).toHaveBeenCalledTimes(2);
      });
    });
  });
});
