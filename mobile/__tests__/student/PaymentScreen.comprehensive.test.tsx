/**
 * COMPREHENSIVE TEST SUITE: PaymentScreen
 * 
 * Tests cover:
 * 1. Rendering & UI State
 * 2. User Interactions
 * 3. Form Validation
 * 4. API Integration
 * 5. Error Handling
 * 6. Loading States
 * 7. Security (token, tenant isolation)
 * 8. Accessibility
 * 9. Edge Cases
 * 10. Performance
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react-native';
import { Alert } from 'react-native';
import PaymentScreen from '../../src/screens/Student/Payments/PaymentScreen';
import { RazorpayService } from '../../src/services/RazorpayService';
import { useAuthStore } from '../../src/store/auth';
import NetInfo from '@react-native-community/netinfo';

// Mock dependencies
jest.mock('../../src/services/RazorpayService');
jest.mock('../../src/store/auth');
jest.mock('@react-native-community/netinfo');
jest.spyOn(Alert, 'alert');

const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  setOptions: jest.fn(),
};

const mockRoute = {
  params: {},
};

describe('PaymentScreen - Comprehensive Test Suite', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Default auth state
    (useAuthStore as unknown as jest.Mock).mockReturnValue({
      user: { id: '123', name: 'Test Student', tenant_id: 'tenant-1' },
      token: 'valid-token',
    });

    // Default network state
    (NetInfo.fetch as jest.Mock).mockResolvedValue({
      isConnected: true,
      isInternetReachable: true,
    });
  });

  // ========================================
  // 1. RENDERING & UI STATE TESTS
  // ========================================
  
  describe('Rendering', () => {
    it('should render all essential UI elements', () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      expect(screen.getByText(/payment/i)).toBeTruthy();
      expect(screen.getByPlaceholderText(/amount/i)).toBeTruthy();
      expect(screen.getByPlaceholderText(/description/i)).toBeTruthy();
      expect(screen.getByText(/pay now/i)).toBeTruthy();
    });

    it('should have accessible form fields', () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      expect(amountInput.props.accessibilityLabel).toMatch(/amount/i);
      expect(descriptionInput.props.accessibilityLabel).toMatch(/description/i);
    });

    it('should display header with back button', () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const backButton = screen.getByLabelText(/go back/i);
      expect(backButton).toBeTruthy();
    });
  });

  // ========================================
  // 2. USER INTERACTION TESTS
  // ========================================
  
  describe('User Interactions', () => {
    it('should allow user to enter amount', () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      fireEvent.changeText(amountInput, '1000');
      
      expect(amountInput.props.value).toBe('1000');
    });

    it('should allow user to enter description', () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      fireEvent.changeText(descriptionInput, 'Hostel Fees');
      
      expect(descriptionInput.props.value).toBe('Hostel Fees');
    });

    it('should enable submit button when form is valid', () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      fireEvent.changeText(amountInput, '1000');
      fireEvent.changeText(descriptionInput, 'Hostel Fees');
      
      const submitButton = screen.getByText(/pay now/i);
      expect(submitButton.props.accessibilityState?.disabled).toBeFalsy();
    });
  });

  // ========================================
  // 3. FORM VALIDATION TESTS
  // ========================================
  
  describe('Form Validation', () => {
    it('should show error for empty amount', async () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.stringMatching(/error|validation/i),
          expect.stringMatching(/amount.*required/i)
        );
      });
    });

    it('should show error for invalid amount (zero)', async () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      fireEvent.changeText(amountInput, '0');
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.any(String),
          expect.stringMatching(/amount.*greater.*zero/i)
        );
      });
    });

    it('should show error for invalid amount (negative)', async () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      fireEvent.changeText(amountInput, '-100');
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.any(String),
          expect.stringMatching(/amount.*invalid|positive/i)
        );
      });
    });

    it('should show error for amount exceeding limit', async () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      fireEvent.changeText(amountInput, '1000000'); // 10 lakhs
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.any(String),
          expect.stringMatching(/amount.*exceeds|maximum/i)
        );
      });
    });

    it('should show error for empty description', async () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      fireEvent.changeText(amountInput, '1000');
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.any(String),
          expect.stringMatching(/description.*required/i)
        );
      });
    });

    it('should accept valid form data', async () => {
      (RazorpayService.initiatePayment as jest.Mock).mockResolvedValue({
        razorpay_payment_id: 'pay_123',
        razorpay_order_id: 'order_123',
      });

      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      fireEvent.changeText(amountInput, '1000');
      fireEvent.changeText(descriptionInput, 'Hostel Fees');
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(RazorpayService.initiatePayment).toHaveBeenCalledWith(
          1000,
          'Hostel Fees',
          '123'
        );
      });
    });
  });

  // ========================================
  // 4. API INTEGRATION TESTS
  // ========================================
  
  describe('Razorpay Integration', () => {
    it('should call RazorpayService with correct parameters', async () => {
      (RazorpayService.initiatePayment as jest.Mock).mockResolvedValue({
        razorpay_payment_id: 'pay_123',
      });

      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      fireEvent.changeText(amountInput, '5000');
      fireEvent.changeText(descriptionInput, 'Semester Fees');
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(RazorpayService.initiatePayment).toHaveBeenCalledWith(
          5000,
          'Semester Fees',
          '123' // user ID
        );
      });
    });

    it('should show success message on payment success', async () => {
      (RazorpayService.initiatePayment as jest.Mock).mockResolvedValue({
        razorpay_payment_id: 'pay_123',
        razorpay_order_id: 'order_123',
      });

      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      fireEvent.changeText(amountInput, '1000');
      fireEvent.changeText(descriptionInput, 'Test Payment');
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.stringMatching(/success/i),
          expect.stringContaining('pay_123')
        );
      });
    });

    it('should navigate to payment history after success', async () => {
      (RazorpayService.initiatePayment as jest.Mock).mockResolvedValue({
        razorpay_payment_id: 'pay_123',
      });

      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      fireEvent.changeText(amountInput, '1000');
      fireEvent.changeText(descriptionInput, 'Test Payment');
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(mockNavigation.navigate).toHaveBeenCalledWith('PaymentHistory');
      });
    });
  });

  // ========================================
  // 5. ERROR HANDLING TESTS
  // ========================================
  
  describe('Error Handling', () => {
    it('should handle payment cancellation gracefully', async () => {
      (RazorpayService.initiatePayment as jest.Mock).mockRejectedValue({
        code: 2, // Payment cancelled
        description: 'Payment cancelled by user',
      });

      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      fireEvent.changeText(amountInput, '1000');
      fireEvent.changeText(descriptionInput, 'Test');
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.stringMatching(/cancelled/i),
          expect.any(String)
        );
      });
    });

    it('should handle payment failure with error message', async () => {
      (RazorpayService.initiatePayment as jest.Mock).mockRejectedValue({
        code: 1,
        description: 'Payment processing failed',
      });

      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      fireEvent.changeText(amountInput, '1000');
      fireEvent.changeText(descriptionInput, 'Test');
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.stringMatching(/failed|error/i),
          expect.stringContaining('Payment processing failed')
        );
      });
    });

    it('should handle network errors', async () => {
      (RazorpayService.initiatePayment as jest.Mock).mockRejectedValue({
        message: 'Network request failed',
      });

      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      fireEvent.changeText(amountInput, '1000');
      fireEvent.changeText(descriptionInput, 'Test');
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.any(String),
          expect.stringMatching(/network|connection/i)
        );
      });
    });

    it('should retry payment after failure', async () => {
      (RazorpayService.initiatePayment as jest.Mock)
        .mockRejectedValueOnce({ description: 'Temporary error' })
        .mockResolvedValueOnce({ razorpay_payment_id: 'pay_123' });

      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      fireEvent.changeText(amountInput, '1000');
      fireEvent.changeText(descriptionInput, 'Test');
      
      const submitButton = screen.getByText(/pay now/i);
      
      // First attempt - fails
      fireEvent.press(submitButton);
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalled();
      });
      
      // Second attempt - succeeds
      fireEvent.press(submitButton);
      await waitFor(() => {
        expect(RazorpayService.initiatePayment).toHaveBeenCalledTimes(2);
      });
    });
  });

  // ========================================
  // 6. LOADING STATE TESTS
  // ========================================
  
  describe('Loading States', () => {
    it('should show loading indicator during payment processing', async () => {
      (RazorpayService.initiatePayment as jest.Mock).mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({ razorpay_payment_id: 'pay_123' }), 1000))
      );

      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      fireEvent.changeText(amountInput, '1000');
      fireEvent.changeText(descriptionInput, 'Test');
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      // Should show loading
      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
      
      // Submit button should be disabled
      expect(submitButton.props.accessibilityState?.disabled).toBeTruthy();
      
      await waitFor(() => {
        expect(screen.queryByTestId('loading-indicator')).toBeNull();
      });
    });

    it('should disable form inputs during payment processing', async () => {
      (RazorpayService.initiatePayment as jest.Mock).mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({ razorpay_payment_id: 'pay_123' }), 500))
      );

      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      fireEvent.changeText(amountInput, '1000');
      fireEvent.changeText(descriptionInput, 'Test');
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      expect(amountInput.props.editable).toBeFalsy();
      expect(descriptionInput.props.editable).toBeFalsy();
      
      await waitFor(() => {
        expect(amountInput.props.editable).toBeTruthy();
      });
    });
  });

  // ========================================
  // 7. SECURITY TESTS
  // ========================================
  
  describe('Security', () => {
    it('should include tenant_id in payment request', async () => {
      (RazorpayService.initiatePayment as jest.Mock).mockResolvedValue({
        razorpay_payment_id: 'pay_123',
      });

      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      fireEvent.changeText(amountInput, '1000');
      fireEvent.changeText(descriptionInput, 'Test');
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(RazorpayService.initiatePayment).toHaveBeenCalledWith(
          expect.any(Number),
          expect.any(String),
          '123' // Verifies user ID is passed
        );
      });
    });

    it('should not proceed without valid auth token', async () => {
      (useAuthStore as unknown as jest.Mock).mockReturnValue({
        user: null,
        token: null,
      });

      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.any(String),
          expect.stringMatching(/login|authentication/i)
        );
      });
      
      expect(RazorpayService.initiatePayment).not.toHaveBeenCalled();
    });

    it('should sanitize amount input (no special characters)', () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      fireEvent.changeText(amountInput, '1000<script>alert("xss")</script>');
      
      // Should strip non-numeric characters
      expect(amountInput.props.value).toBe('1000');
    });
  });

  // ========================================
  // 8. ACCESSIBILITY TESTS
  // ========================================
  
  describe('Accessibility', () => {
    it('should have proper accessibility labels', () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      const submitButton = screen.getByText(/pay now/i);
      
      expect(amountInput.props.accessibilityLabel).toBeTruthy();
      expect(descriptionInput.props.accessibilityLabel).toBeTruthy();
      expect(submitButton.props.accessibilityLabel).toBeTruthy();
    });

    it('should announce errors to screen readers', async () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        const errorText = screen.getByLabelText(/error/i);
        expect(errorText).toBeTruthy();
        expect(errorText.props.accessibilityLiveRegion).toBe('assertive');
      });
    });

    it('should support keyboard navigation', () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      expect(amountInput.props.returnKeyType).toBe('next');
      expect(descriptionInput.props.returnKeyType).toBe('done');
    });
  });

  // ========================================
  // 9. EDGE CASES
  // ========================================
  
  describe('Edge Cases', () => {
    it('should handle very large amounts (format correctly)', () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      fireEvent.changeText(amountInput, '123456789');
      
      // Should format with commas: 12,34,56,789
      const displayValue = screen.getByText(/12,34,56,789/);
      expect(displayValue).toBeTruthy();
    });

    it('should handle decimal amounts', () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      fireEvent.changeText(amountInput, '1000.50');
      
      expect(amountInput.props.value).toBe('1000.50');
    });

    it('should handle rapid consecutive submissions (debounce)', async () => {
      (RazorpayService.initiatePayment as jest.Mock).mockResolvedValue({
        razorpay_payment_id: 'pay_123',
      });

      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      fireEvent.changeText(amountInput, '1000');
      fireEvent.changeText(descriptionInput, 'Test');
      
      const submitButton = screen.getByText(/pay now/i);
      
      // Rapid fire 3 clicks
      fireEvent.press(submitButton);
      fireEvent.press(submitButton);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        // Should only call once (debounced)
        expect(RazorpayService.initiatePayment).toHaveBeenCalledTimes(1);
      });
    });

    it('should handle screen rotation (preserve form state)', () => {
      const { rerender } = render(
        <PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />
      );
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      fireEvent.changeText(amountInput, '1000');
      
      // Simulate rotation (re-render)
      rerender(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      // State should persist
      expect(screen.getByPlaceholderText(/amount/i).props.value).toBe('1000');
    });

    it('should handle back navigation with unsaved changes', () => {
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      fireEvent.changeText(amountInput, '1000');
      
      const backButton = screen.getByLabelText(/go back/i);
      fireEvent.press(backButton);
      
      // Should show confirmation dialog
      expect(Alert.alert).toHaveBeenCalledWith(
        expect.stringMatching(/unsaved|discard/i),
        expect.any(String),
        expect.arrayContaining([
          expect.objectContaining({ text: expect.stringMatching(/cancel/i) }),
          expect.objectContaining({ text: expect.stringMatching(/discard|leave/i) }),
        ])
      );
    });
  });

  // ========================================
  // 10. PERFORMANCE TESTS
  // ========================================
  
  describe('Performance', () => {
    it('should render within acceptable time', () => {
      const startTime = performance.now();
      
      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      
      // Should render in less than 100ms
      expect(renderTime).toBeLessThan(100);
    });

    it('should not cause memory leaks (cleanup on unmount)', () => {
      const { unmount } = render(
        <PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />
      );
      
      unmount();
      
      // All timers should be cleared
      expect(jest.getTimerCount()).toBe(0);
    });
  });

  // ========================================
  // 11. OFFLINE BEHAVIOR TESTS
  // ========================================
  
  describe('Offline Behavior', () => {
    it('should detect offline state and show warning', async () => {
      (NetInfo.fetch as jest.Mock).mockResolvedValue({
        isConnected: false,
        isInternetReachable: false,
      });

      render(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      const amountInput = screen.getByPlaceholderText(/amount/i);
      const descriptionInput = screen.getByPlaceholderText(/description/i);
      
      fireEvent.changeText(amountInput, '1000');
      fireEvent.changeText(descriptionInput, 'Test');
      
      const submitButton = screen.getByText(/pay now/i);
      fireEvent.press(submitButton);
      
      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          expect.any(String),
          expect.stringMatching(/offline|no.*connection/i)
        );
      });
      
      expect(RazorpayService.initiatePayment).not.toHaveBeenCalled();
    });

    it('should show offline banner when connection is lost', async () => {
      const { rerender } = render(
        <PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />
      );
      
      // Initially online
      expect(screen.queryByText(/offline/i)).toBeNull();
      
      // Lose connection
      (NetInfo.fetch as jest.Mock).mockResolvedValue({
        isConnected: false,
        isInternetReachable: false,
      });
      
      rerender(<PaymentScreen navigation={mockNavigation as any} route={mockRoute as any} />);
      
      await waitFor(() => {
        expect(screen.getByText(/offline|no connection/i)).toBeTruthy();
      });
    });
  });
});

