/**
 * RazorpayService Tests
 * 
 * Tests for Razorpay payment integration
 * P0 Priority - Money is involved
 */

import { RazorpayService } from '../../src/services/RazorpayService';
import { api } from '../../src/lib/api-client';
import RazorpayCheckout from 'react-native-razorpay';
import { Alert } from 'react-native';

jest.mock('../../src/lib/api-client');
jest.mock('react-native-razorpay');
jest.spyOn(Alert, 'alert');

const mockApi = api as jest.Mocked<typeof api>;

describe('RazorpayService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initiatePayment', () => {
    it('should create order on backend', async () => {
      mockApi.post.mockResolvedValue({
        data: {
          id: 'order_123',
          amount: 100000,
          currency: 'INR',
          receipt: 'receipt_123',
        },
      } as any);

      (RazorpayCheckout.open as jest.Mock).mockResolvedValue({
        razorpay_payment_id: 'pay_123',
        razorpay_order_id: 'order_123',
      });

      await RazorpayService.initiatePayment(1000, 'Hostel Fees', 'student-123');

      expect(mockApi.post).toHaveBeenCalledWith('/payments/create-order', {
        amount: 1000,
        currency: 'INR',
        description: 'Hostel Fees',
        notes: {
          description: 'Hostel Fees',
          student_id: 'student-123',
        },
        receipt: expect.stringContaining('receipt_'),
      });
    });

    it('should open Razorpay checkout with correct options', async () => {
      mockApi.post.mockResolvedValue({
        data: {
          id: 'order_123',
          amount: 100000,
          currency: 'INR',
        },
      } as any);

      (RazorpayCheckout.open as jest.Mock).mockResolvedValue({
        razorpay_payment_id: 'pay_123',
      });

      await RazorpayService.initiatePayment(1000, 'Test Payment', 'student-123');

      expect(RazorpayCheckout.open).toHaveBeenCalledWith(
        expect.objectContaining({
          description: 'Test Payment',
          currency: 'INR',
          amount: 100000,
          order_id: 'order_123',
          theme: { color: '#1E56D9' },
        })
      );
    });

    it('should handle payment cancellation', async () => {
      mockApi.post.mockResolvedValue({
        data: { id: 'order_123', amount: 100000, currency: 'INR' },
      } as any);

      (RazorpayCheckout.open as jest.Mock).mockRejectedValue({
        code: 2,
        description: 'Payment cancelled by user',
      });

      await expect(
        RazorpayService.initiatePayment(1000, 'Test', 'student-123')
      ).rejects.toMatchObject({
        code: 2,
        description: 'Payment cancelled by user',
      });

      expect(Alert.alert).toHaveBeenCalledWith(
        'Payment Failed',
        'Payment cancelled by user'
      );
    });

    it('should handle payment failure', async () => {
      mockApi.post.mockResolvedValue({
        data: { id: 'order_123', amount: 100000, currency: 'INR' },
      } as any);

      (RazorpayCheckout.open as jest.Mock).mockRejectedValue({
        code: 1,
        description: 'Payment processing failed',
      });

      await expect(
        RazorpayService.initiatePayment(1000, 'Test', 'student-123')
      ).rejects.toMatchObject({
        code: 1,
      });
    });

    it('should handle order creation failure', async () => {
      mockApi.post.mockRejectedValue({
        response: {
          status: 500,
          data: { message: 'Internal server error' },
        },
      });

      await expect(
        RazorpayService.initiatePayment(1000, 'Test', 'student-123')
      ).rejects.toBeTruthy();

      expect(RazorpayCheckout.open).not.toHaveBeenCalled();
    });

    it('should validate amount is positive', async () => {
      await expect(
        RazorpayService.initiatePayment(0, 'Test', 'student-123')
      ).rejects.toThrow(/positive/i);

      expect(mockApi.post).not.toHaveBeenCalled();
    });

    it('should validate amount is not too large', async () => {
      await expect(
        RazorpayService.initiatePayment(10000000, 'Test', 'student-123')
      ).rejects.toThrow(/exceeds|maximum/i);

      expect(mockApi.post).not.toHaveBeenCalled();
    });
  });
});

