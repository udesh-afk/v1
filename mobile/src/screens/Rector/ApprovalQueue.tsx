import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import {useRectorStore} from '../../store/rector';
import {OfflineBanner} from '../../components/OfflineBanner';
import StepUpOtpModal from '../../components/StepUpOtpModal';

const ApprovalQueue = () => {
  const {
    approvals,
    fetchingApprovals,
    mutating,
    lastError,
    fetchApprovals,
    decideOutPass,
    isOnline,
    offlineQueue,
  } = useRectorStore();

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [decisionNote, setDecisionNote] = useState('');
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    id: number;
    decision: 'approved' | 'declined';
    note?: string;
  } | null>(null);
  
  // Filters
  const [showFilters, setShowFilters] = useState(false);
  const [filterHostel, setFilterHostel] = useState<number | undefined>();
  const [filterReason, setFilterReason] = useState<string | undefined>();
  const [filterOvernight, setFilterOvernight] = useState<boolean | undefined>();

  useEffect(() => {
    applyFilters();
  }, [filterHostel, filterReason, filterOvernight]);

  const applyFilters = () => {
    const filters: any = {};
    if (filterHostel) filters.hostel_id = filterHostel;
    if (filterReason) filters.reason = filterReason;
    if (filterOvernight !== undefined) filters.overnight = filterOvernight;
    
    fetchApprovals(filters);
  };

  const clearFilters = () => {
    setFilterHostel(undefined);
    setFilterReason(undefined);
    setFilterOvernight(undefined);
    fetchApprovals();
  };

  const hasActiveFilters = filterHostel || filterReason || filterOvernight !== undefined;

  useEffect(() => {
    if (lastError) {
      // Check if it's a step-up OTP required error
      if (lastError.includes('step-up') || lastError.includes('Step-Up')) {
        // Don't show the error alert, the modal will handle it
        return;
      }
      Alert.alert('Error', lastError);
    }
  }, [lastError]);

  const handleApprove = async (id: number) => {
    try {
      await decideOutPass(id, 'approved', decisionNote || undefined);
      Alert.alert('Success', 'Out-pass approved');
      setSelectedId(null);
      setDecisionNote('');
      fetchApprovals(); // Refresh list
    } catch (error: any) {
      // Check if step-up OTP is required (428 status)
      if (error?.status === 428 || error?.step_up_required) {
        setPendingAction({id, decision: 'approved', note: decisionNote || undefined});
        setShowOtpModal(true);
      } else {
        // Error already handled by store
      }
    }
  };

  const handleDecline = async (id: number) => {
    if (!decisionNote.trim()) {
      Alert.alert('Note Required', 'Please provide a reason for declining');
      return;
    }

    try {
      await decideOutPass(id, 'declined', decisionNote);
      Alert.alert('Success', 'Out-pass declined');
      setSelectedId(null);
      setDecisionNote('');
      fetchApprovals();
    } catch (error: any) {
      // Check if step-up OTP is required (428 status)
      if (error?.status === 428 || error?.step_up_required) {
        setPendingAction({id, decision: 'declined', note: decisionNote});
        setShowOtpModal(true);
      } else {
        // Error already handled by store
      }
    }
  };

  const handleOtpSuccess = async () => {
    setShowOtpModal(false);
    
    if (!pendingAction) return;

    // Retry the approval action after OTP verification
    try {
      await decideOutPass(
        pendingAction.id,
        pendingAction.decision,
        pendingAction.note,
      );
      Alert.alert(
        'Success',
        `Out-pass ${pendingAction.decision === 'approved' ? 'approved' : 'declined'}`,
      );
      setSelectedId(null);
      setDecisionNote('');
      setPendingAction(null);
      fetchApprovals();
    } catch (error) {
      Alert.alert('Error', 'Failed to complete action. Please try again.');
      setPendingAction(null);
    }
  };

  const handleOtpCancel = () => {
    setShowOtpModal(false);
    setPendingAction(null);
  };

  const renderItem = ({item}: {item: any}) => {
    const isExpanded = selectedId === item.id;

    return (
      <View style={styles.card}>
        <TouchableOpacity
          onPress={() => {
            setSelectedId(isExpanded ? null : item.id);
            if (!isExpanded) {
              setDecisionNote(''); // Reset note when expanding
            }
          }}
          style={styles.cardHeader}>
          <View style={styles.studentInfo}>
            <Text style={styles.studentName}>{item.student_name}</Text>
            <Text style={styles.studentMeta}>
              {item.hostel_name} • {item.student_room}
            </Text>
            <View style={styles.badges}>
              <View
                style={[styles.badge, item.overnight && styles.overnightBadge]}>
                <Text style={styles.badgeText}>{item.reason}</Text>
              </View>
              {item.overnight && (
                <View style={[styles.badge, styles.overnightBadge]}>
                  <Text style={styles.badgeText}>Overnight</Text>
                </View>
              )}
            </View>
          </View>
          <View style={styles.timeInfo}>
            <Text style={styles.timeText}>{item.hours_pending}h</Text>
            <Text style={styles.timeLabel}>pending</Text>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.expandedSection}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Requested:</Text>
              <Text style={styles.detailValue}>
                {new Date(item.requested_at).toLocaleString()}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Return by:</Text>
              <Text style={styles.detailValue}>
                {new Date(item.valid_until).toLocaleString()}
              </Text>
            </View>
            {item.note && (
              <View style={styles.noteSection}>
                <Text style={styles.detailLabel}>Student Note:</Text>
                <Text style={styles.noteText}>{item.note}</Text>
              </View>
            )}

            <TextInput
              style={styles.input}
              placeholder="Optional note (required for decline)"
              value={decisionNote}
              onChangeText={setDecisionNote}
              multiline
              numberOfLines={3}
            />

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.button, styles.approveButton]}
                onPress={() => handleApprove(item.id)}
                disabled={mutating}>
                {mutating ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.buttonText}>✓ Approve</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.declineButton]}
                onPress={() => handleDecline(item.id)}
                disabled={mutating}>
                {mutating ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.buttonText}>✗ Decline</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  };

  if (fetchingApprovals && approvals.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <OfflineBanner isOnline={isOnline} offlineQueue={offlineQueue} />

      {/* Filter Controls */}
      <View style={styles.filterSection}>
        <View style={styles.filterHeader}>
          <TouchableOpacity
            style={styles.filterToggle}
            onPress={() => setShowFilters(!showFilters)}>
            <Text style={styles.filterToggleText}>
              🔍 Filters {hasActiveFilters && '(Active)'}
            </Text>
            <Text style={styles.filterToggleIcon}>
              {showFilters ? '▼' : '▶'}
            </Text>
          </TouchableOpacity>
          {hasActiveFilters && (
            <TouchableOpacity style={styles.clearButton} onPress={clearFilters}>
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
          )}
        </View>

        {showFilters && (
          <View style={styles.filterControls}>
            {/* Reason Filter */}
            <View style={styles.filterRow}>
              <Text style={styles.filterLabel}>Reason:</Text>
              <View style={styles.filterOptions}>
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    filterReason === undefined && styles.filterChipActive,
                  ]}
                  onPress={() => setFilterReason(undefined)}>
                  <Text
                    style={[
                      styles.filterChipText,
                      filterReason === undefined &&
                        styles.filterChipTextActive,
                    ]}>
                    All
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    filterReason === 'Normal' && styles.filterChipActive,
                  ]}
                  onPress={() => setFilterReason('Normal')}>
                  <Text
                    style={[
                      styles.filterChipText,
                      filterReason === 'Normal' && styles.filterChipTextActive,
                    ]}>
                    Normal
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    filterReason === 'Leave' && styles.filterChipActive,
                  ]}
                  onPress={() => setFilterReason('Leave')}>
                  <Text
                    style={[
                      styles.filterChipText,
                      filterReason === 'Leave' && styles.filterChipTextActive,
                    ]}>
                    Leave
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    filterReason === 'Sick' && styles.filterChipActive,
                  ]}
                  onPress={() => setFilterReason('Sick')}>
                  <Text
                    style={[
                      styles.filterChipText,
                      filterReason === 'Sick' && styles.filterChipTextActive,
                    ]}>
                    Sick
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Overnight Filter */}
            <View style={styles.filterRow}>
              <Text style={styles.filterLabel}>Type:</Text>
              <View style={styles.filterOptions}>
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    filterOvernight === undefined && styles.filterChipActive,
                  ]}
                  onPress={() => setFilterOvernight(undefined)}>
                  <Text
                    style={[
                      styles.filterChipText,
                      filterOvernight === undefined &&
                        styles.filterChipTextActive,
                    ]}>
                    All
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    filterOvernight === false && styles.filterChipActive,
                  ]}
                  onPress={() => setFilterOvernight(false)}>
                  <Text
                    style={[
                      styles.filterChipText,
                      filterOvernight === false && styles.filterChipTextActive,
                    ]}>
                    Regular
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    filterOvernight === true && styles.filterChipActive,
                  ]}
                  onPress={() => setFilterOvernight(true)}>
                  <Text
                    style={[
                      styles.filterChipText,
                      filterOvernight === true && styles.filterChipTextActive,
                    ]}>
                    Overnight
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </View>

      {approvals.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No Pending Approvals</Text>
          <Text style={styles.emptyText}>
            {hasActiveFilters
              ? 'No approvals match your filters'
              : 'All caught up!'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={approvals}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.list}
          refreshing={fetchingApprovals}
          onRefresh={() => applyFilters()}
        />
      )}

      {/* Step-Up OTP Modal */}
      <StepUpOtpModal
        visible={showOtpModal}
        purpose="rector_approval"
        onSuccess={handleOtpSuccess}
        onCancel={handleOtpCancel}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  studentMeta: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
  },
  badge: {
    backgroundColor: '#E0EAFF',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1E56D9',
  },
  overnightBadge: {
    backgroundColor: '#FEF3C7',
  },
  timeInfo: {
    alignItems: 'flex-end',
  },
  timeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F59E0B',
  },
  timeLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  expandedSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  noteSection: {
    marginTop: 8,
    marginBottom: 12,
  },
  noteText: {
    fontSize: 14,
    color: '#111827',
    marginTop: 4,
    fontStyle: 'italic',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    marginVertical: 12,
    fontSize: 14,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  approveButton: {
    backgroundColor: '#16A34A',
  },
  declineButton: {
    backgroundColor: '#DC2626',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
  },
  filterSection: {
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  filterToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterToggleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  filterToggleIcon: {
    fontSize: 12,
    color: '#6B7280',
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#FEE2E2',
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#DC2626',
  },
  filterControls: {
    padding: 12,
    paddingTop: 0,
  },
  filterRow: {
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 8,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterChipActive: {
    backgroundColor: '#1E56D9',
    borderColor: '#1E56D9',
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterChipTextActive: {
    color: '#FFF',
  },
});

export default ApprovalQueue;

