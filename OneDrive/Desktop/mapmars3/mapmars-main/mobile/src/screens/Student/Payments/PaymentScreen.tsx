/**
 * Payment Screen
 * Handles Razorpay payment processing for students
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { razorpayService } from '../../../services/RazorpayService';
import { LoadingState } from '../../../components/common/LoadingState';

export default function PaymentScreen({ navigation }: any) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (!description) {
      Alert.alert('Error', 'Please enter a description');
      return;
    }

    setLoading(true);
    try {
      const amountInPaise = Math.round(parseFloat(amount) * 100);
      
      const result = await razorpayService.processPayment({
        amount: amountInPaise,
        description,
        notes: {
          payment_type: 'hostel_fee',
          timestamp: new Date().toISOString(),
        },
      });

      Alert.alert(
        'Payment Successful',
        `Payment ID: ${result.razorpay_payment_id}`,
        [
          {
            text: 'View History',
            onPress: () => navigation.navigate('PaymentHistory'),
          },
          { text: 'OK' },
        ]
      );

      // Reset form
      setAmount('');
      setDescription('');
    } catch (error: any) {
      Alert.alert(
        'Payment Failed',
        error.message || 'Unable to process payment'
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingState message="Processing payment..." />;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Make Payment</Text>
        <Text style={styles.subtitle}>Enter payment details</Text>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Amount (₹)</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter amount"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            accessibilityLabel="Payment amount"
            accessibilityHint="Enter the payment amount in rupees"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Enter payment description"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            accessibilityLabel="Payment description"
            accessibilityHint="Enter description for this payment"
          />
        </View>

        <TouchableOpacity
          style={styles.payButton}
          onPress={handlePayment}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="Pay now"
          accessibilityHint="Tap to proceed with payment"
        >
          <Text style={styles.payButtonText}>
            Pay ₹{amount || '0.00'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => navigation.navigate('PaymentHistory')}
          accessibilityRole="button"
          accessibilityLabel="View payment history"
        >
          <Text style={styles.historyButtonText}>
            View Payment History
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#111827',
    minHeight: 48,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  payButton: {
    backgroundColor: '#1E56D9',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
    minHeight: 56,
    justifyContent: 'center',
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  historyButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1E56D9',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
    minHeight: 56,
    justifyContent: 'center',
  },
  historyButtonText: {
    color: '#1E56D9',
    fontSize: 16,
    fontWeight: '600',
  },
});

