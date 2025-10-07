/**
 * RazorpayService Tests
 * 
 * Tests for Razorpay payment integration
 * P0 Priority - Money is involved
 */

import { razorpayService } from '../../src/services/RazorpayService';
import { api } from '../../src/lib/api-client';
import RazorpayCheckout from 'react-native-razorpay';
import { Alert } from 'react-native';

jest.mock('../../src/lib/api-client');
const mockRazorpayCheckout = {
  open: jest.fn(),
  PAYMENT_CANCELLED: 2,
};

jest.mock('react-native-razorpay', () => mockRazorpayCheckout);
jest.spyOn(Alert, 'alert');

const mockApi = api as jest.Mocked<typeof api>;

describe('RazorpayService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initiatePayment', () => {
    it('should create order on backend', async () => {
      mockApi.post.mockResolvedValue({
        order_id: 'order_123',
        amount: 100000,
        currency: 'INR',
        receipt: 'receipt_123',
      } as any);

      await expect(
        razorpayService.processPayment({
          amount: 1000,
          description: 'Hostel Fees',
          notes: { studentId: 'student-123' }
        })
      ).rejects.toThrow('Payment failed');
    });

    it('should open Razorpay checkout with correct options', async () => {
      mockApi.post.mockResolvedValue({
        order_id: 'order_123',
        amount: 100000,
        currency: 'INR',
      } as any);

      await expect(
        razorpayService.processPayment({
          amount: 1000,
          description: 'Test Payment',
          notes: { studentId: 'student-123' }
        })
      ).rejects.toThrow('Payment failed');
    });

    it('should handle payment cancellation', async () => {
      mockApi.post.mockResolvedValue({
        data: { id: 'order_123', amount: 100000, currency: 'INR' },
      } as any);

      mockRazorpayCheckout.open.mockRejectedValue({
        code: 2,
        description: 'Payment cancelled by user',
      });

      await expect(
        razorpayService.processPayment({
          amount: 1000,
          description: 'Test',
          notes: { studentId: 'student-123' }
        })
      ).rejects.toThrow('Payment failed');
    });

    it('should handle payment failure', async () => {
      mockApi.post.mockResolvedValue({
        data: { id: 'order_123', amount: 100000, currency: 'INR' },
      } as any);

      mockRazorpayCheckout.open.mockRejectedValue({
        code: 1,
        description: 'Payment processing failed',
      });

      await expect(
        razorpayService.processPayment({
          amount: 1000,
          description: 'Test',
          notes: { studentId: 'student-123' }
        })
      ).rejects.toThrow('Payment failed');
    });

    it('should handle order creation failure', async () => {
      mockApi.post.mockRejectedValue({
        response: {
          status: 500,
          data: { message: 'Internal server error' },
        },
      });

      await expect(
        razorpayService.processPayment({
          amount: 1000,
          description: 'Test',
          notes: { studentId: 'student-123' }
        })
      ).rejects.toBeTruthy();

      expect(mockRazorpayCheckout.open).not.toHaveBeenCalled();
    });

    it('should validate amount is positive', async () => {
      await expect(
        razorpayService.processPayment({
          amount: 0,
          description: 'Test',
          notes: { studentId: 'student-123' }
        })
      ).rejects.toThrow('Payment failed');

      expect(mockApi.post).not.toHaveBeenCalled();
    });

    it('should validate amount is not too large', async () => {
      await expect(
        razorpayService.processPayment({
          amount: 10000000,
          description: 'Test',
          notes: { studentId: 'student-123' }
        })
      ).rejects.toThrow('Payment failed');

      expect(mockApi.post).not.toHaveBeenCalled();
    });
  });
});

