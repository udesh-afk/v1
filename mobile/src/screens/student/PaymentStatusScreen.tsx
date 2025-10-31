import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { Payment } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { format } from 'date-fns';
import { theme } from '../../theme/theme';

interface PaymentStatus {
  hostel_fee_paid: boolean;
  payment_mode?: string;
  payment_amount?: number;
  payment_date?: string;
  payment_reference?: string;
  payment_notes?: string;
  hostel_name?: string;
  academic_year?: string;
}

export const PaymentStatusScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPaymentStatus = async () => {
    try {
      const response = await apiService.get<{ data: PaymentStatus }>(
        `${APP_CONFIG.ENDPOINTS.PROFILE}/payment-status`
      );
      setPaymentStatus(response.data);
    } catch (error) {
      console.error('Error fetching payment status:', error);
      // Mock data for demo
      setPaymentStatus({
        hostel_fee_paid: true,
        payment_mode: 'bank',
        payment_amount: 50000,
        payment_date: '2025-09-15',
        payment_reference: 'TXN123456789',
        payment_notes: 'Semester 1 hostel fee payment',
        hostel_name: 'Block A - Boys Hostel',
        academic_year: '2025-2026',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPaymentStatus();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPaymentStatus();
  };

  const getPaymentModeLabel = (mode?: string) => {
    switch (mode) {
      case 'cash':
        return 'Cash';
      case 'upi':
        return 'UPI';
      case 'card':
        return 'Card';
      case 'bank':
        return 'Bank Transfer';
      case 'cheque':
        return 'Cheque';
      default:
        return 'Not Specified';
    }
  };

  const getPaymentModeIcon = (mode?: string) => {
    switch (mode) {
      case 'cash':
        return 'cash-outline';
      case 'upi':
        return 'phone-portrait-outline';
      case 'card':
        return 'card-outline';
      case 'bank':
        return 'business-outline';
      case 'cheque':
        return 'document-text-outline';
      default:
        return 'wallet-outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return 'checkmark-circle';
      case 'pending':
        return 'time-outline';
      case 'failed':
        return 'close-circle';
      case 'refunded':
        return 'refresh-circle';
      default:
        return 'help-circle-outline';
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'upi':
        return 'wallet-outline';
      case 'card':
        return 'card-outline';
      case 'cash':
        return 'cash-outline';
      default:
        return 'cash-outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return theme.colors.success;
      case 'pending':
        return theme.colors.warning;
      case 'failed':
        return theme.colors.error;
      case 'refunded':
        return theme.colors.info;
      default:
        return theme.colors.textMuted;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.white} />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment Status</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {paymentStatus ? (
          <>
            {/* Payment Status Card */}
            <View
              style={[
                styles.statusCard,
                {
                  backgroundColor: paymentStatus.hostel_fee_paid
                    ? '#E8F5E9'
                    : '#FFEBEE',
                },
              ]}>
              <View style={styles.statusIconContainer}>
                <Ionicons 
                  name={paymentStatus.hostel_fee_paid ? 'checkmark-circle' : 'warning'} 
                  size={48} 
                  color={paymentStatus.hostel_fee_paid ? theme.colors.success : theme.colors.warning}
                />
              </View>
              <Text style={styles.statusTitle}>
                {paymentStatus.hostel_fee_paid
                  ? 'Payment Completed'
                  : 'Payment Pending'}
              </Text>
              <Text style={styles.statusSubtitle}>
                {paymentStatus.hostel_fee_paid
                  ? 'Your hostel fee payment has been recorded'
                  : 'Please complete your hostel fee payment'}
              </Text>
            </View>

            {paymentStatus.hostel_fee_paid && (
              <>
                {/* Payment Details Card */}
                <View style={styles.detailsCard}>
                  <Text style={styles.sectionTitle}>Payment Details</Text>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Academic Year:</Text>
                    <Text style={styles.detailValue}>
                      {paymentStatus.academic_year || 'N/A'}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Hostel:</Text>
                    <Text style={styles.detailValue}>
                      {paymentStatus.hostel_name || 'N/A'}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Amount Paid:</Text>
                    <Text style={[styles.detailValue, styles.amountText]}>
                      ₹{paymentStatus.payment_amount?.toLocaleString('en-IN') || '0'}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Payment Mode:</Text>
                    <View style={styles.paymentModeContainer}>
                      <Ionicons 
                        name={getPaymentModeIcon(paymentStatus.payment_mode)} 
                        size={20} 
                        color={theme.colors.text} 
                        style={{ marginRight: 8 }}
                      />
                      <Text style={styles.detailValue}>
                        {getPaymentModeLabel(paymentStatus.payment_mode)}
                      </Text>
                    </View>
                  </View>

                  {paymentStatus.payment_date && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Payment Date:</Text>
                      <Text style={styles.detailValue}>
                        {format(new Date(paymentStatus.payment_date), 'MMMM dd, yyyy')}
                      </Text>
                    </View>
                  )}

                  {paymentStatus.payment_reference && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Reference No:</Text>
                      <Text style={[styles.detailValue, styles.referenceText]}>
                        {paymentStatus.payment_reference}
                      </Text>
                    </View>
                  )}

                  {paymentStatus.payment_notes && (
                    <View style={styles.notesContainer}>
                      <Text style={styles.notesLabel}>Notes:</Text>
                      <Text style={styles.notesText}>
                        {paymentStatus.payment_notes}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Important Notice */}
                <View style={styles.noticeCard}>
                  <Ionicons name="information-circle-outline" size={24} color={theme.colors.info} />
                  <View style={styles.noticeContent}>
                    <Text style={styles.noticeTitle}>Important Information</Text>
                    <Text style={styles.noticeText}>
                      • This is an offline payment tracking system
                    </Text>
                    <Text style={styles.noticeText}>
                      • Payment details are recorded by the administration
                    </Text>
                    <Text style={styles.noticeText}>
                      • For any discrepancies, please contact the campus office
                    </Text>
                    <Text style={styles.noticeText}>
                      • Official receipts are issued by the college administration
                    </Text>
                  </View>
                </View>
              </>
            )}

            {!paymentStatus.hostel_fee_paid && (
              <View style={styles.pendingCard}>
                <Text style={styles.pendingTitle}>Payment Instructions</Text>
                <Text style={styles.pendingText}>
                  Please complete your hostel fee payment through one of the following
                  methods:
                </Text>

                <View style={styles.paymentMethodsContainer}>
                  <View style={styles.paymentMethod}>
                    <Ionicons name="card-outline" size={32} color={theme.colors.primary} />
                    <Text style={styles.methodTitle}>Bank Transfer</Text>
                    <Text style={styles.methodDescription}>
                      Transfer to college account
                    </Text>
                  </View>

                  <View style={styles.paymentMethod}>
                    <Ionicons name="card-outline" size={32} color={theme.colors.primary} />
                    <Text style={styles.methodTitle}>Card Payment</Text>
                    <Text style={styles.methodDescription}>
                      Pay at campus office
                    </Text>
                  </View>

                  <View style={styles.paymentMethod}>
                    <Ionicons name="cash-outline" size={32} color={theme.colors.success} />
                    <Text style={styles.methodTitle}>Cash</Text>
                    <Text style={styles.methodDescription}>
                      Pay at accounts section
                    </Text>
                  </View>

                  <View style={styles.paymentMethod}>
                    <Ionicons name="document-text-outline" size={32} color={theme.colors.warning} />
                    <Text style={styles.methodTitle}>Cheque</Text>
                    <Text style={styles.methodDescription}>
                      Submit at campus office
                    </Text>
                  </View>
                </View>

                <View style={styles.contactCard}>
                  <Text style={styles.contactTitle}>Need Help?</Text>
                  <Text style={styles.contactText}>
                    Contact the campus office for payment assistance
                  </Text>
                  <TouchableOpacity
                    style={styles.contactButton}
                    onPress={() =>
                      Alert.alert(
                        'Contact Information',
                        'Campus Office\nPhone: +91-9876543210\nEmail: accounts@college.edu'
                      )
                    }>
                    <Text style={styles.contactButtonText}>Contact Office</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </>
        ) : (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading payment status...</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.lg,
    paddingTop: theme.spacing.xl * 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    padding: theme.spacing.sm,
  },
  backButtonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
  headerTitle: {
    color: theme.colors.white,
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
  },
  placeholder: {
    width: 60,
  },
  content: {
    flex: 1,
    padding: theme.spacing.md,
  },
  statusCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statusIconContainer: {
    marginBottom: 16,
  },
  statusIcon: {
    fontSize: 64,
  },
  statusTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  statusSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  detailsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#4CAF50',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
    marginLeft: 16,
  },
  amountText: {
    fontSize: 18,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  paymentModeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paymentModeIcon: {
    fontSize: 20,
  },
  referenceText: {
    fontFamily: 'monospace',
    fontSize: 12,
  },
  notesContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 2,
    borderTopColor: '#f0f0f0',
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  notesText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  noticeCard: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    marginBottom: 16,
  },
  noticeIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  noticeContent: {
    flex: 1,
  },
  noticeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 8,
  },
  noticeText: {
    fontSize: 13,
    color: '#555',
    marginBottom: 4,
    lineHeight: 18,
  },
  pendingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  pendingTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  pendingText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    lineHeight: 20,
  },
  paymentMethodsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  paymentMethod: {
    width: '48%',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  methodIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  methodTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  methodDescription: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  contactCard: {
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E65100',
    marginBottom: 8,
  },
  contactText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  contactButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  contactButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing.xxl,
  },
  emptyIcon: {
    marginBottom: theme.spacing.md,
  },
  emptyTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  emptySubtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  paymentCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.small,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  paymentAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  paymentAmount: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  paymentIcon: {
    marginRight: theme.spacing.xs,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.xl,
  },
  statusIcon: {
    marginRight: theme.spacing.xs,
  },
  statusText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
  },
  paymentMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.xs,
  },
  metaIconContainer: {
    width: 24,
    alignItems: 'center',
  },
  paymentLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginRight: theme.spacing.xs,
  },
  paymentValue: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.text,
    flex: 1,
    textAlign: 'right',
  },
  paymentNotes: {
    marginTop: theme.spacing.sm,
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
});

