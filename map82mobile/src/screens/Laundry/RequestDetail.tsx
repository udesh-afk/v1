import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
  ScrollView,
  TextInput,
  RefreshControl,
} from 'react-native';
import {useLaundryStore} from '../../store/laundry';
import type {LaundryRequestStatus} from '../../api/laundry';
import {OfflineBanner} from '../../components/OfflineBanner';

const STATUS_ACTIONS: Record<
  LaundryRequestStatus,
  {next: LaundryRequestStatus; label: string; color: string; requiresInput?: boolean}[]
> = {
  pending: [
    {next: 'scheduled', label: 'Schedule for Collection', color: '#3B82F6'},
    {next: 'cancelled', label: 'Cancel', color: '#EF4444'},
  ],
  scheduled: [
    {next: 'collected', label: 'Mark as Collected', color: '#F59E0B', requiresInput: true},
    {next: 'cancelled', label: 'Cancel', color: '#EF4444'},
  ],
  collected: [
    {next: 'washing', label: 'Start Washing', color: '#06B6D4'},
    {next: 'lost', label: 'Mark as Lost', color: '#DC2626'},
    {next: 'damaged', label: 'Mark as Damaged', color: '#EA580C'},
  ],
  washing: [
    {next: 'drying', label: 'Start Drying', color: '#6366F1'},
    {next: 'lost', label: 'Mark as Lost', color: '#DC2626'},
    {next: 'damaged', label: 'Mark as Damaged', color: '#EA580C'},
  ],
  drying: [
    {next: 'ready', label: 'Mark Ready for Pickup', color: '#10B981'},
    {next: 'lost', label: 'Mark as Lost', color: '#DC2626'},
    {next: 'damaged', label: 'Mark as Damaged', color: '#EA580C'},
  ],
  ready: [
    {next: 'delivered', label: 'Mark as Delivered', color: '#059669', requiresInput: true},
  ],
  delivered: [
    {next: 'completed', label: 'Complete', color: '#059669'},
  ],
  completed: [],
  cancelled: [],
  lost: [],
  damaged: [],
};

export default function RequestDetail({route, navigation}: any) {
  const {requestId} = route.params;
  const {
    currentRequest,
    loading,
    error,
    fetchRequest,
    updateRequestStatus,
    collectRequest,
    deliverRequest,
    clearError,
    isOnline,
    offlineQueue,
  } = useLaundryStore();

  const [updating, setUpdating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showInputModal, setShowInputModal] = useState(false);
  const [modalAction, setModalAction] = useState<{status: LaundryRequestStatus; label: string} | null>(null);
  const [itemsCount, setItemsCount] = useState('');
  const [weight, setWeight] = useState('');
  const [notes, setNotes] = useState('');

  const loadData = async () => {
    await fetchRequest(requestId);
  };

  useEffect(() => {
    loadData();
  }, [requestId]);

  useEffect(() => {
    if (error) {
      Alert.alert('Error', error, [{text: 'OK', onPress: clearError}]);
    }
  }, [error]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleStatusChange = async (newStatus: LaundryRequestStatus, label: string, requiresInput?: boolean) => {
    if (requiresInput) {
      setModalAction({status: newStatus, label});
      setShowInputModal(true);
      if (currentRequest) {
        setItemsCount(String(currentRequest.items_count || ''));
        setWeight(currentRequest.weight ? String(currentRequest.weight) : '');
      }
      return;
    }

    Alert.alert(
      'Confirm Status Change',
      `Are you sure you want to ${label.toLowerCase()}?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Confirm',
          onPress: async () => {
            setUpdating(true);
            try {
              await updateRequestStatus(requestId, newStatus);
              Alert.alert('Success', `Request ${label.toLowerCase()} successfully`);
              await loadData();
            } catch (err) {
              // Error already handled by store
            } finally {
              setUpdating(false);
            }
          },
        },
      ]
    );
  };

  const handleSubmitWithInput = async () => {
    if (!modalAction) return;

    const itemsCountNum = parseInt(itemsCount, 10);
    if (isNaN(itemsCountNum) || itemsCountNum <= 0) {
      Alert.alert('Error', 'Please enter a valid items count');
      return;
    }

    setUpdating(true);
    setShowInputModal(false);

    try {
      if (modalAction.status === 'collected') {
        await collectRequest(requestId, {
          method: 'manual',
          items_count: itemsCountNum,
          weight: weight ? parseFloat(weight) : undefined,
          notes,
        });
      } else if (modalAction.status === 'delivered') {
        await deliverRequest(requestId, {
          method: 'manual',
          notes,
        });
      }
      Alert.alert('Success', `Request ${modalAction.label.toLowerCase()} successfully`);
      await loadData();
      setItemsCount('');
      setWeight('');
      setNotes('');
      setModalAction(null);
    } catch (err) {
      // Error already handled by store
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status: LaundryRequestStatus) => {
    const colors: Record<LaundryRequestStatus, string> = {
      pending: '#6B7280',
      scheduled: '#3B82F6',
      collected: '#F59E0B',
      washing: '#06B6D4',
      drying: '#6366F1',
      ready: '#10B981',
      delivered: '#059669',
      completed: '#059669',
      cancelled: '#EF4444',
      lost: '#DC2626',
      damaged: '#EA580C',
    };
    return colors[status] || '#6B7280';
  };

  if (loading && !currentRequest) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
        <Text style={styles.loadingText}>Loading request details...</Text>
      </View>
    );
  }

  if (!currentRequest) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorIcon}>❌</Text>
        <Text style={styles.errorText}>Request not found</Text>
      </View>
    );
  }

  const actions = STATUS_ACTIONS[currentRequest.status] || [];

  return (
    <View style={styles.container}>
      <OfflineBanner isOnline={isOnline} offlineQueue={offlineQueue} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#1E56D9"
          />
        }
      >
        {/* Student Info Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Student Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Name:</Text>
            <Text style={styles.value}>
              {currentRequest.student?.name || `Student #${currentRequest.student_id}`}
            </Text>
          </View>
          {currentRequest.student?.uid && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>UID:</Text>
              <Text style={styles.value}>{currentRequest.student.uid}</Text>
            </View>
          )}
          {currentRequest.student?.room_number && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Room:</Text>
              <Text style={styles.value}>{currentRequest.student.room_number}</Text>
            </View>
          )}
        </View>

        {/* Request Details Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Request Details</Text>
          
          <View style={styles.statusRow}>
            <Text style={styles.label}>Status:</Text>
            <View
              style={[
                styles.statusBadge,
                {backgroundColor: getStatusColor(currentRequest.status) + '20'},
              ]}
            >
              <Text style={[styles.statusValue, {color: getStatusColor(currentRequest.status)}]}>
                {currentRequest.status.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.label}>Items Count:</Text>
            <Text style={styles.value}>{currentRequest.items_count || 0}</Text>
          </View>

          {currentRequest.weight && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Weight:</Text>
              <Text style={styles.value}>{currentRequest.weight} kg</Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Text style={styles.label}>Created:</Text>
            <Text style={styles.value}>
              {new Date(currentRequest.created_at).toLocaleString()}
            </Text>
          </View>

          {currentRequest.collected_at && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Collected:</Text>
              <Text style={styles.value}>
                {new Date(currentRequest.collected_at).toLocaleString()}
              </Text>
            </View>
          )}

          {currentRequest.delivered_at && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Delivered:</Text>
              <Text style={styles.value}>
                {new Date(currentRequest.delivered_at).toLocaleString()}
              </Text>
            </View>
          )}
        </View>

        {/* Notes Card */}
        {(currentRequest.collection_notes || currentRequest.delivery_notes) && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Notes</Text>
            {currentRequest.collection_notes && (
              <View style={styles.noteBlock}>
                <Text style={styles.noteLabel}>Collection Notes:</Text>
                <Text style={styles.noteText}>{currentRequest.collection_notes}</Text>
              </View>
            )}
            {currentRequest.delivery_notes && (
              <View style={styles.noteBlock}>
                <Text style={styles.noteLabel}>Delivery Notes:</Text>
                <Text style={styles.noteText}>{currentRequest.delivery_notes}</Text>
              </View>
            )}
          </View>
        )}

        {/* Actions Card */}
        {actions.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Actions</Text>
            <View style={styles.actionsContainer}>
              {actions.map((action, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.actionButton,
                    {backgroundColor: action.color},
                    (updating || !isOnline) && styles.actionButtonDisabled,
                  ]}
                  onPress={() => handleStatusChange(action.next, action.label, action.requiresInput)}
                  disabled={updating || !isOnline}
                >
                  {updating ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={styles.actionButtonText}>{action.label}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
            {!isOnline && (
              <Text style={styles.offlineWarning}>
                Actions will be queued until connection is restored
              </Text>
            )}
          </View>
        )}

        {(currentRequest.status === 'completed' || 
          currentRequest.status === 'cancelled' || 
          currentRequest.status === 'lost' || 
          currentRequest.status === 'damaged') && (
          <View style={[
            styles.statusBanner,
            {backgroundColor: getStatusColor(currentRequest.status) + '20'},
          ]}>
            <Text style={styles.statusBannerText}>
              This request is {currentRequest.status}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Input Modal */}
      {showInputModal && modalAction && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{modalAction.label}</Text>
            
            {modalAction.status === 'collected' && (
              <>
                <Text style={styles.inputLabel}>Items Count *</Text>
                <TextInput
                  style={styles.input}
                  value={itemsCount}
                  onChangeText={setItemsCount}
                  keyboardType="number-pad"
                  placeholder="Enter number of items"
                />

                <Text style={styles.inputLabel}>Weight (kg)</Text>
                <TextInput
                  style={styles.input}
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="decimal-pad"
                  placeholder="Enter weight (optional)"
                />
              </>
            )}

            <Text style={styles.inputLabel}>Notes</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              placeholder="Add any notes (optional)"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => {
                  setShowInputModal(false);
                  setModalAction(null);
                  setItemsCount('');
                  setWeight('');
                  setNotes('');
                }}
              >
                <Text style={styles.modalButtonTextCancel}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleSubmitWithInput}
              >
                <Text style={styles.modalButtonText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusValue: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 12,
  },
  noteBlock: {
    marginBottom: 12,
  },
  noteLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  noteText: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  actionsContainer: {
    gap: 12,
  },
  actionButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  offlineWarning: {
    fontSize: 12,
    color: '#F59E0B',
    marginTop: 12,
    textAlign: 'center',
  },
  statusBanner: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statusBannerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#6B7280',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#FFF',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonCancel: {
    backgroundColor: '#F3F4F6',
  },
  modalButtonConfirm: {
    backgroundColor: '#1E56D9',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  modalButtonTextCancel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
});

