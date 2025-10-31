import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { stepUpOtpService } from '../../services/stepup-otp.service';
import { GatePass } from '../../types';
import { format } from 'date-fns';
import { theme } from '../../theme/theme';

export const GatePassApprovalScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [pendingPasses, setPendingPasses] = useState<GatePass[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const fetchPendingPasses = async () => {
    try {
      const response = await apiService.get<{ data: GatePass[] }>(
        '/gate-passes?status=pending&limit=50'
      );
      setPendingPasses(response.data);
    } catch (error) {
      console.error('Error fetching pending gate passes:', error);
      Alert.alert('Error', 'Failed to fetch pending gate passes');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPendingPasses();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPendingPasses();
  };

  const handleApprove = async (pass: GatePass) => {
    setProcessingId(pass.id);

    try {
      // Execute with step-up OTP
      await stepUpOtpService.executeSensitiveAction(
        {
          action: 'approve_gate_pass',
          resource_type: 'gate_pass',
          resource_id: pass.id,
          metadata: {
            student_uid: pass.student_id,
            student_name: pass.student_name,
            purpose: pass.purpose,
          },
        },
        async () => {
          // Get step-up session token
          const sessionToken = stepUpOtpService.getSessionToken();

          // Call API with session token
          return await apiService.post(
            `/gate-passes/${pass.id}/approve`,
            {
              approved_by: user?.name,
              approved_at: new Date().toISOString(),
            },
            {
              headers: {
                'X-Step-Up-Token': sessionToken,
              },
            }
          );
        }
      );

      Alert.alert('Success', 'Gate pass approved successfully');
      fetchPendingPasses();
    } catch (error: any) {
      if (error.message === 'User cancelled verification') {
        Alert.alert('Cancelled', 'Approval cancelled by user');
      } else {
        console.error('Approval error:', error);
        Alert.alert('Error', 'Failed to approve gate pass');
      }
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (pass: GatePass) => {
    Alert.prompt(
      'Reject Gate Pass',
      'Please provide a reason for rejection:',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async (reason) => {
            if (!reason || reason.trim().length === 0) {
              Alert.alert('Error', 'Rejection reason is required');
              return;
            }

            setProcessingId(pass.id);

            try {
              // Rejection also requires step-up
              await stepUpOtpService.executeSensitiveAction(
                {
                  action: 'reject_gate_pass',
                  resource_type: 'gate_pass',
                  resource_id: pass.id,
                  metadata: {
                    student_uid: pass.student_id,
                    student_name: pass.student_name,
                    reason: reason.trim(),
                  },
                },
                async () => {
                  const sessionToken = stepUpOtpService.getSessionToken();

                  return await apiService.post(
                    `/gate-passes/${pass.id}/reject`,
                    {
                      rejected_by: user?.name,
                      rejection_reason: reason.trim(),
                      rejected_at: new Date().toISOString(),
                    },
                    {
                      headers: {
                        'X-Step-Up-Token': sessionToken,
                      },
                    }
                  );
                }
              );

              Alert.alert('Success', 'Gate pass rejected');
              fetchPendingPasses();
            } catch (error: any) {
              if (error.message === 'User cancelled verification') {
                Alert.alert('Cancelled', 'Rejection cancelled by user');
              } else {
                console.error('Rejection error:', error);
                Alert.alert('Error', 'Failed to reject gate pass');
              }
            } finally {
              setProcessingId(null);
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const isProcessing = (passId: number) => processingId === passId;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading gate passes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gate Pass Approvals</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Pending Gate Passes */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {pendingPasses.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-done-circle" size={64} color="#4CAF50" style={styles.emptyIcon} />
            <Text style={styles.emptyTitle}>All Caught Up!</Text>
            <Text style={styles.emptySubtitle}>
              No pending gate passes require your approval
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.countBanner}>
              <Text style={styles.countText}>
                {pendingPasses.length} pending approval{pendingPasses.length !== 1 ? 's' : ''}
              </Text>
            </View>

            {pendingPasses.map((pass) => (
              <View key={pass.id} style={styles.passCard}>
                {/* Student Info */}
                <View style={styles.passHeader}>
                  <View>
                    <Text style={styles.passStudent}>{pass.student_name}</Text>
                    <Text style={styles.passHostel}>
                      {pass.hostel_name} • Student ID: {pass.student_id}
                    </Text>
                  </View>
                  <View style={styles.pendingBadge}>
                    <Ionicons name="time-outline" size={14} color="#fff" style={{ marginRight: 4 }} />
                    <Text style={styles.pendingText}>PENDING</Text>
                  </View>
                </View>

                {/* Purpose */}
                <View style={styles.purposeSection}>
                  <Text style={styles.purposeLabel}>Purpose:</Text>
                  <Text style={styles.purposeText}>{pass.purpose}</Text>
                </View>

                {/* Schedule */}
                <View style={styles.scheduleSection}>
                  <View style={styles.scheduleRow}>
                    <Text style={styles.scheduleLabel}>Going Out:</Text>
                    <Text style={styles.scheduleValue}>
                      {format(new Date(pass.out_date), 'MMM dd, yyyy')} at {pass.out_time}
                    </Text>
                  </View>
                  <View style={styles.scheduleRow}>
                    <Text style={styles.scheduleLabel}>Expected Return:</Text>
                    <Text style={styles.scheduleValue}>
                      {format(new Date(pass.expected_in_date), 'MMM dd, yyyy')} at{' '}
                      {pass.expected_in_time}
                    </Text>
                  </View>
                </View>

                {/* Requested Date */}
                <Text style={styles.requestedDate}>
                  Requested: {format(new Date(pass.created_at), 'MMM dd, yyyy HH:mm')}
                </Text>

                {/* Security Badge */}
                <View style={styles.securityNotice}>
                  <Ionicons name="lock-closed-outline" size={18} color="#FF9800" style={{ marginRight: 8 }} />
                  <Text style={styles.securityText}>
                    Approval requires OTP verification
                  </Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      styles.rejectButton,
                      isProcessing(pass.id) && styles.disabledButton,
                    ]}
                    onPress={() => handleReject(pass)}
                    disabled={isProcessing(pass.id)}>
                    {isProcessing(pass.id) ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Ionicons name="close-circle-outline" size={20} color="#fff" style={{ marginRight: 6 }} />
                        <Text style={styles.actionButtonText}>Reject</Text>
                      </>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      styles.approveButton,
                      isProcessing(pass.id) && styles.disabledButton,
                    ]}
                    onPress={() => handleApprove(pass)}
                    disabled={isProcessing(pass.id)}>
                    {isProcessing(pass.id) ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Ionicons name="checkmark-circle-outline" size={20} color="#fff" style={{ marginRight: 6 }} />
                        <Text style={styles.actionButtonText}>Approve</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#4CAF50',
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 60,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  countBanner: {
    backgroundColor: '#fff3cd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  countText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#856404',
  },
  emptyState: {
    backgroundColor: '#fff',
    padding: 60,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 40,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  passCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  passHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  passStudent: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  passHostel: {
    fontSize: 14,
    color: '#666',
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF9800',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  pendingText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  purposeSection: {
    marginBottom: 16,
  },
  purposeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  purposeText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
  },
  scheduleSection: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  scheduleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  scheduleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  scheduleValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    textAlign: 'right',
  },
  requestedDate: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginBottom: 12,
  },
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e3f2fd',
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
  },
  securityText: {
    fontSize: 13,
    color: '#1976d2',
    fontWeight: '500',
    flex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    gap: 8,
  },
  approveButton: {
    backgroundColor: '#4CAF50',
  },
  rejectButton: {
    backgroundColor: '#f44336',
  },
  disabledButton: {
    opacity: 0.6,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default GatePassApprovalScreen;

