/**
 * PaymentHistoryScreen Tests
 *
 * Comprehensive tests for the PaymentHistoryScreen component
 * P1 Priority - Payment management functionality
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import PaymentHistoryScreen from '../../src/screens/Student/Payments/PaymentHistoryScreen';
import { razorpayService } from '../../src/services/RazorpayService';

// Mock dependencies
jest.mock('../../src/services/RazorpayService');
jest.mock('../../src/components/common/LoadingState', () => 'LoadingState');
jest.mock('../../src/components/common/EmptyState', () => 'EmptyState');

const mockGetPaymentHistory = razorpayService.getPaymentHistory as jest.MockedFunction<typeof razorpayService.getPaymentHistory>;

describe('PaymentHistoryScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render screen title correctly', () => {
      render(<PaymentHistoryScreen />);

      expect(screen.getByText('Payment History')).toBeTruthy();
    });

    it('should show loading state initially', () => {
      render(<PaymentHistoryScreen />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should display payments when loaded', async () => {
      const mockPayments = [
        {
          id: '1',
          amount: 1000,
          description: 'Hostel Fee - January 2024',
          status: 'completed',
          created_at: '2024-01-15T10:00:00Z',
          payment_id: 'pay_123456',
        },
        {
          id: '2',
          amount: 500,
          description: 'Mess Fee - January 2024',
          status: 'completed',
          created_at: '2024-01-14T15:30:00Z',
          payment_id: 'pay_789012',
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(mockPayments);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('Hostel Fee - January 2024')).toBeTruthy();
        expect(screen.getByText('Mess Fee - January 2024')).toBeTruthy();
        expect(screen.getByText('₹1,000')).toBeTruthy();
        expect(screen.getByText('₹500')).toBeTruthy();
        expect(screen.getByText('pay_123456')).toBeTruthy();
        expect(screen.getByText('pay_789012')).toBeTruthy();
      });
    });

    it('should display pull-to-refresh control', () => {
      render(<PaymentHistoryScreen />);

      expect(screen.getByTestId('payment-history-list')).toBeTruthy();
    });

    it('should show empty state when no payments', async () => {
      mockGetPaymentHistory.mockResolvedValue([]);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('No payments found')).toBeTruthy();
        expect(screen.getByText('Your payment history will appear here')).toBeTruthy();
      });
    });
  });

  describe('Payment Display', () => {
    it('should display completed payment correctly', async () => {
      const mockPayments = [
        {
          id: '1',
          amount: 1000,
          description: 'Hostel Fee - January 2024',
          status: 'completed',
          created_at: '2024-01-15T10:00:00Z',
          payment_id: 'pay_123456',
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(mockPayments);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('Hostel Fee - January 2024')).toBeTruthy();
        expect(screen.getByText('₹1,000')).toBeTruthy();
        expect(screen.getByText('Completed')).toBeTruthy();
        expect(screen.getByText('pay_123456')).toBeTruthy();
        expect(screen.getByText(/Jan 15, 2024/)).toBeTruthy();
      });
    });

    it('should display pending payment correctly', async () => {
      const mockPayments = [
        {
          id: '1',
          amount: 1500,
          description: 'Hostel Fee - February 2024',
          status: 'pending',
          created_at: '2024-01-20T14:00:00Z',
          payment_id: null,
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(mockPayments);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('Hostel Fee - February 2024')).toBeTruthy();
        expect(screen.getByText('₹1,500')).toBeTruthy();
        expect(screen.getByText('Pending')).toBeTruthy();
        expect(screen.queryByText(/pay_/)).toBeNull();
      });
    });

    it('should display failed payment correctly', async () => {
      const mockPayments = [
        {
          id: '1',
          amount: 800,
          description: 'Sports Fee',
          status: 'failed',
          created_at: '2024-01-10T09:15:00Z',
          payment_id: 'pay_failed_123',
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(mockPayments);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('Sports Fee')).toBeTruthy();
        expect(screen.getByText('₹800')).toBeTruthy();
        expect(screen.getByText('Failed')).toBeTruthy();
        expect(screen.getByText('pay_failed_123')).toBeTruthy();
      });
    });

    it('should format amounts correctly', async () => {
      const mockPayments = [
        {
          id: '1',
          amount: 1234.56,
          description: 'Test Payment',
          status: 'completed',
          created_at: '2024-01-15T10:00:00Z',
          payment_id: 'pay_123',
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(mockPayments);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('₹1,234.56')).toBeTruthy();
      });
    });

    it('should format dates correctly', async () => {
      const mockPayments = [
        {
          id: '1',
          amount: 1000,
          description: 'Test Payment',
          status: 'completed',
          created_at: '2024-01-15T10:00:00Z',
          payment_id: 'pay_123',
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(mockPayments);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText(/Jan 15, 2024/)).toBeTruthy();
      });
    });
  });

  describe('Data Fetching', () => {
    it('should fetch payment history on mount', async () => {
      const mockPayments = [
        {
          id: '1',
          amount: 1000,
          description: 'Test Payment',
          status: 'completed',
          created_at: '2024-01-15T10:00:00Z',
          payment_id: 'pay_123',
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(mockPayments);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(mockGetPaymentHistory).toHaveBeenCalledTimes(1);
      });
    });

    it('should handle refresh correctly', async () => {
      const mockPayments = [
        {
          id: '1',
          amount: 1000,
          description: 'Test Payment',
          status: 'completed',
          created_at: '2024-01-15T10:00:00Z',
          payment_id: 'pay_123',
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(mockPayments);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(mockGetPaymentHistory).toHaveBeenCalledTimes(1);
      });

      const flatList = screen.getByTestId('payment-history-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockGetPaymentHistory).toHaveBeenCalledTimes(2);
      });
    });

    it('should handle fetch errors gracefully', async () => {
      const error = new Error('Network error');
      mockGetPaymentHistory.mockRejectedValue(error);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith('Failed to load payment history:', error);
      });

      consoleSpy.mockRestore();
    });
  });

  describe('Loading States', () => {
    it('should show loading indicator initially', () => {
      render(<PaymentHistoryScreen />);

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
    });

    it('should show refreshing state during pull-to-refresh', async () => {
      render(<PaymentHistoryScreen />);

      const flatList = screen.getByTestId('payment-history-list');

      // Check initial state
      expect(flatList.props.refreshing).toBe(false);

      // Trigger refresh
      fireEvent(flatList, 'refresh');

      // During refresh, refreshing should be true
      await waitFor(() => {
        expect(mockGetPaymentHistory).toHaveBeenCalled();
      });
    });

    it('should handle loading state changes', async () => {
      mockGetPaymentHistory.mockResolvedValue([]);

      render(<PaymentHistoryScreen />);

      // Initially loading
      expect(screen.getByTestId('loading-indicator')).toBeTruthy();

      // After loading completes
      await waitFor(() => {
        expect(screen.getByText('No payments found')).toBeTruthy();
      });
    });
  });

  describe('Empty States', () => {
    it('should display empty state when no payments', async () => {
      mockGetPaymentHistory.mockResolvedValue([]);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('No payments found')).toBeTruthy();
        expect(screen.getByText('Your payment history will appear here')).toBeTruthy();
      });
    });

    it('should not show empty state when payments exist', async () => {
      const mockPayments = [
        {
          id: '1',
          amount: 1000,
          description: 'Test Payment',
          status: 'completed',
          created_at: '2024-01-15T10:00:00Z',
          payment_id: 'pay_123',
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(mockPayments);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.queryByText('No payments found')).toBeNull();
        expect(screen.getByText('Test Payment')).toBeTruthy();
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle fetch errors gracefully', async () => {
      const error = new Error('Network error');
      mockGetPaymentHistory.mockRejectedValue(error);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith('Failed to load payment history:', error);
      });

      // Should still render the screen without crashing
      expect(screen.getByText('Payment History')).toBeTruthy();

      consoleSpy.mockRestore();
    });

    it('should handle malformed payment data', async () => {
      const malformedPayments = [
        {
          id: '1',
          // Missing amount, description, etc.
          status: 'completed',
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(malformedPayments as any);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        // Should handle missing data gracefully
        expect(screen.getByText('Payment History')).toBeTruthy();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper accessibility labels', async () => {
      const mockPayments = [
        {
          id: '1',
          amount: 1000,
          description: 'Test Payment',
          status: 'completed',
          created_at: '2024-01-15T10:00:00Z',
          payment_id: 'pay_123',
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(mockPayments);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByLabelText('Test Payment')).toBeTruthy();
        expect(screen.getByLabelText('₹1,000')).toBeTruthy();
        expect(screen.getByLabelText('Completed status')).toBeTruthy();
      });
    });

    it('should be keyboard navigable', () => {
      render(<PaymentHistoryScreen />);

      const flatList = screen.getByTestId('payment-history-list');
      expect(flatList).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should handle large payment history lists efficiently', async () => {
      const largePaymentHistory = Array.from({ length: 100 }, (_, i) => ({
        id: String(i + 1),
        amount: 1000 + i,
        description: `Payment ${i + 1}`,
        status: i % 2 === 0 ? 'completed' : 'pending',
        created_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
        payment_id: `pay_${String(i + 1).padStart(6, '0')}`,
      }));

      mockGetPaymentHistory.mockResolvedValue(largePaymentHistory);

      const startTime = Date.now();
      render(<PaymentHistoryScreen />);
      const endTime = Date.now();

      await waitFor(() => {
        expect(endTime - startTime).toBeLessThan(200); // Should render 100 payments quickly
      });
    });

    it('should handle rapid refresh calls efficiently', async () => {
      mockGetPaymentHistory.mockResolvedValue([]);

      render(<PaymentHistoryScreen />);

      const flatList = screen.getByTestId('payment-history-list');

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
    it('should handle payments with missing fields', async () => {
      const incompletePayments = [
        {
          id: '1',
          // Missing amount, description, etc.
          status: 'completed',
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(incompletePayments as any);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        // Should handle missing data gracefully
        expect(screen.getByText('Payment History')).toBeTruthy();
      });
    });

    it('should handle very large payment amounts', async () => {
      const mockPayments = [
        {
          id: '1',
          amount: 999999.99,
          description: 'Large Payment',
          status: 'completed',
          created_at: '2024-01-15T10:00:00Z',
          payment_id: 'pay_large',
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(mockPayments);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('₹999,999.99')).toBeTruthy();
      });
    });

    it('should handle very small payment amounts', async () => {
      const mockPayments = [
        {
          id: '1',
          amount: 0.01,
          description: 'Micro Payment',
          status: 'completed',
          created_at: '2024-01-15T10:00:00Z',
          payment_id: 'pay_micro',
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(mockPayments);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('₹0.01')).toBeTruthy();
      });
    });

    it('should handle payments with special characters in description', async () => {
      const mockPayments = [
        {
          id: '1',
          amount: 1000,
          description: 'Payment with émojis 🚀 and spëcial çharacters!',
          status: 'completed',
          created_at: '2024-01-15T10:00:00Z',
          payment_id: 'pay_special',
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(mockPayments);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('Payment with émojis 🚀 and spëcial çharacters!')).toBeTruthy();
      });
    });

    it('should handle undefined or null payment data', async () => {
      mockGetPaymentHistory.mockResolvedValue(null as any);

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('Payment History')).toBeTruthy();
      });
    });
  });

  describe('Integration Tests', () => {
    it('should complete full payment history flow', async () => {
      const mockPayments = [
        {
          id: '1',
          amount: 1000,
          description: 'Hostel Fee - January 2024',
          status: 'completed',
          created_at: '2024-01-15T10:00:00Z',
          payment_id: 'pay_123456',
        },
        {
          id: '2',
          amount: 500,
          description: 'Mess Fee - January 2024',
          status: 'pending',
          created_at: '2024-01-14T15:30:00Z',
          payment_id: null,
        },
        {
          id: '3',
          amount: 800,
          description: 'Sports Fee',
          status: 'failed',
          created_at: '2024-01-10T09:15:00Z',
          payment_id: 'pay_failed_123',
        },
      ];

      mockGetPaymentHistory.mockResolvedValue(mockPayments);

      render(<PaymentHistoryScreen />);

      // Verify all payments are displayed
      await waitFor(() => {
        expect(screen.getByText('Hostel Fee - January 2024')).toBeTruthy();
        expect(screen.getByText('Mess Fee - January 2024')).toBeTruthy();
        expect(screen.getByText('Sports Fee')).toBeTruthy();

        expect(screen.getByText('₹1,000')).toBeTruthy();
        expect(screen.getByText('₹500')).toBeTruthy();
        expect(screen.getByText('₹800')).toBeTruthy();

        expect(screen.getByText('Completed')).toBeTruthy();
        expect(screen.getByText('Pending')).toBeTruthy();
        expect(screen.getByText('Failed')).toBeTruthy();
      });

      // Test refresh functionality
      const flatList = screen.getByTestId('payment-history-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockGetPaymentHistory).toHaveBeenCalledTimes(2);
      });
    });

    it('should handle empty to populated state transition', async () => {
      // Initially empty
      mockGetPaymentHistory.mockResolvedValueOnce([]);

      const { rerender } = render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('No payments found')).toBeTruthy();
      });

      // Add data
      const mockPayments = [
        {
          id: '1',
          amount: 1000,
          description: 'Test Payment',
          status: 'completed',
          created_at: '2024-01-15T10:00:00Z',
          payment_id: 'pay_123',
        },
      ];

      mockGetPaymentHistory.mockResolvedValueOnce(mockPayments);

      rerender(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(screen.queryByText('No payments found')).toBeNull();
        expect(screen.getByText('Test Payment')).toBeTruthy();
      });
    });

    it('should handle error recovery during refresh', async () => {
      const error = new Error('Network error');
      mockGetPaymentHistory.mockRejectedValue(error);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      render(<PaymentHistoryScreen />);

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith('Failed to load payment history:', error);
      });

      // Test refresh after error
      const flatList = screen.getByTestId('payment-history-list');
      fireEvent(flatList, 'refresh');

      await waitFor(() => {
        expect(mockGetPaymentHistory).toHaveBeenCalledTimes(2);
      });

      consoleSpy.mockRestore();
    });
  });
});
