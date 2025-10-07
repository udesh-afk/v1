/**
 * Razorpay Payment Service
 * Handles payment processing for Student app
 */

import RazorpayCheckout from 'react-native-razorpay';
import { apiClient } from '../lib/api-client';

export interface PaymentRequest {
  amount: number; // in paise
  currency?: string;
  description: string;
  orderId?: string;
  prefillContact?: string;
  prefillEmail?: string;
  notes?: Record<string, string>;
}

export interface PaymentResult {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface PaymentOrderResponse {
  order_id: string;
  amount: number;
  currency: string;
  receipt: string;
}

class RazorpayService {
  private razorpayKeyId: string;

  constructor() {
    // Validate key is configured before using
    const keyId = process.env.RAZORPAY_KEY_ID;
    if (!keyId || keyId === 'rzp_test_placeholder') {
      throw new Error('RAZORPAY_KEY_ID must be configured in environment');
    }
    this.razorpayKeyId = keyId;
  }

  /**
   * Create payment order on backend
   */
  async createOrder(
    amount: number,
    description: string,
    metadata?: Record<string, any>
  ): Promise<PaymentOrderResponse> {
    try {
      const response = await apiClient.request<PaymentOrderResponse>({
        method: 'POST',
        url: '/payments/orders',
        data: {
          amount,
          currency: 'INR',
          description,
          metadata,
        },
      });

      return response.data;
    } catch (error) {
      console.error('[Razorpay] Failed to create order:', error);
      throw new Error('Failed to create payment order');
    }
  }

  /**
   * Process payment through Razorpay
   */
  async processPayment(request: PaymentRequest): Promise<PaymentResult> {
    try {
      // Create order on backend first
      const order = await this.createOrder(
        request.amount,
        request.description,
        request.notes
      );

      // Prepare Razorpay checkout options
      const options = {
        description: request.description,
        image: 'https://your-logo-url.com/logo.png', // Replace with actual logo
        currency: request.currency || 'INR',
        key: this.razorpayKeyId,
        amount: request.amount,
        order_id: order.order_id,
        name: 'MAP HMS',
        prefill: {
          email: request.prefillEmail || '',
          contact: request.prefillContact || '',
          name: '',
        },
        theme: { color: '#1E56D9' },
        notes: request.notes,
      };

      // Open Razorpay checkout
      const result = await RazorpayCheckout.open(options);

      // Verify payment on backend
      await this.verifyPayment({
        razorpay_payment_id: result.razorpay_payment_id,
        razorpay_order_id: result.razorpay_order_id,
        razorpay_signature: result.razorpay_signature,
      });

      return result;
    } catch (error: any) {
      console.error('[Razorpay] Payment failed:', error);
      
      if (error.code === 2) { // PAYMENT_CANCELLED
        throw new Error('Payment cancelled by user');
      }
      
      throw new Error(error.description || 'Payment failed');
    }
  }

  /**
   * Verify payment signature on backend
   */
  async verifyPayment(paymentData: PaymentResult): Promise<void> {
    try {
      await apiClient.request({
        method: 'POST',
        url: '/payments/verify',
        data: paymentData,
      });
    } catch (error) {
      console.error('[Razorpay] Payment verification failed:', error);
      throw new Error('Payment verification failed');
    }
  }

  /**
   * Fetch payment history
   */
  async getPaymentHistory(limit: number = 20): Promise<any[]> {
    try {
      const response = await apiClient.request<any[]>({
        method: 'GET',
        url: '/payments/history',
        params: { limit },
      });

      return response.data;
    } catch (error) {
      console.error('[Razorpay] Failed to fetch payment history:', error);
      throw new Error('Failed to fetch payment history');
    }
  }
}

export const razorpayService = new RazorpayService();

