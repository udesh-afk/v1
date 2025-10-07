/**
 * Payment History Screen
 * Displays list of past payments
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { razorpayService } from '../../../services/RazorpayService';
import { LoadingState } from '../../../components/common/LoadingState';
import { EmptyState } from '../../../components/common/EmptyState';

interface Payment {
  id: string;
  amount: number;
  description: string;
  status: string;
  created_at: string;
  payment_id?: string;
}

export default function PaymentHistoryScreen() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadPayments = useCallback(async () => {
    try {
      const history = await razorpayService.getPaymentHistory();
      setPayments(history);
    } catch (error) {
      console.error('Failed to load payment history:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadPayments();
  }, [loadPayments]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatAmount = (amount: number) => {
    return `₹${(amount / 100).toFixed(2)}`;
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid':
      case 'captured':
        return '#10B981';
      case 'pending':
        return '#F59E0B';
      case 'failed':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const renderPaymentItem = ({ item }: { item: Payment }) => (
    <TouchableOpacity
      style={styles.paymentCard}
      accessibilityRole="button"
      accessibilityLabel={`Payment of ${formatAmount(item.amount)} for ${item.description}`}
    >
      <View style={styles.paymentHeader}>
        <Text style={styles.paymentAmount}>{formatAmount(item.amount)}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: `${getStatusColor(item.status)}20` },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: getStatusColor(item.status) },
            ]}
          >
            {item.status}
          </Text>
        </View>
      </View>
      <Text style={styles.paymentDescription}>{item.description}</Text>
      <Text style={styles.paymentDate}>{formatDate(item.created_at)}</Text>
      {item.payment_id && (
        <Text style={styles.paymentId}>ID: {item.payment_id}</Text>
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return <LoadingState message="Loading payment history..." />;
  }

  if (payments.length === 0) {
    return (
      <EmptyState
        title="No Payments Yet"
        message="Your payment history will appear here once you make your first payment."
        icon={<Text style={styles.emptyIcon}>💳</Text>}
      />
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={payments}
        renderItem={renderPaymentItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#1E56D9']}
            tintColor="#1E56D9"
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  listContent: {
    padding: 16,
  },
  paymentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  paymentAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  paymentDescription: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  paymentDate: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  paymentId: {
    fontSize: 10,
    color: '#9CA3AF',
    fontFamily: 'monospace',
  },
  emptyIcon: {
    fontSize: 48,
  },
});

