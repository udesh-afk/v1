import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import {useLaundryStore} from '../../store/laundry';
import type {LaundryCycleStatus} from '../../api/laundry';
import {OfflineBanner} from '../../components/OfflineBanner';

const STATUS_TRANSITIONS: Record<
  LaundryCycleStatus,
  {next: LaundryCycleStatus; label: string; color: string}[]
> = {
  scheduled: [
    {next: 'in_progress', label: 'Start Cycle', color: '#10B981'},
    {next: 'cancelled', label: 'Cancel', color: '#EF4444'},
  ],
  in_progress: [
    {next: 'washing', label: 'Start Washing', color: '#06B6D4'},
    {next: 'cancelled', label: 'Cancel', color: '#EF4444'},
  ],
  washing: [
    {next: 'drying', label: 'Start Drying', color: '#6366F1'},
    {next: 'cancelled', label: 'Cancel', color: '#EF4444'},
  ],
  drying: [
    {next: 'ready', label: 'Mark Ready', color: '#10B981'},
    {next: 'cancelled', label: 'Cancel', color: '#EF4444'},
  ],
  ready: [
    {next: 'completed', label: 'Complete', color: '#059669'},
    {next: 'cancelled', label: 'Cancel', color: '#EF4444'},
  ],
  completed: [],
  cancelled: [],
};

export default function LaundryDetail({route, navigation}: any) {
  const {id} = route.params;
  const {
    currentCycle,
    requests,
    loading,
    error,
    fetchCycle,
    fetchRequests,
    updateCycleStatus,
    clearError,
    isOnline,
    offlineQueue,
  } = useLaundryStore();

  const [updating, setUpdating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    await Promise.all([fetchCycle(id), fetchRequests(id)]);
  };

  useEffect(() => {
    loadData();
  }, [id]);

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

  const handleStatusChange = async (newStatus: LaundryCycleStatus, label: string) => {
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
              await updateCycleStatus(id, newStatus);
              Alert.alert('Success', `Cycle ${label.toLowerCase()} successfully`);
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

  const handleViewRequests = () => {
    navigation.navigate('RequestQueue', {cycleId: id, cycleName: currentCycle?.name});
  };

  if (loading && !currentCycle) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
        <Text style={styles.loadingText}>Loading cycle details...</Text>
      </View>
    );
  }

  if (!currentCycle) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorIcon}>❌</Text>
        <Text style={styles.errorText}>Cycle not found</Text>
      </View>
    );
  }

  const transitions = STATUS_TRANSITIONS[currentCycle.status] || [];
  const completionRate =
    currentCycle.total_requests > 0
      ? Math.round((currentCycle.completed_requests / currentCycle.total_requests) * 100)
      : 0;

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
        {/* Header Card */}
        <View style={styles.card}>
          <Text style={styles.cycleName}>{currentCycle.name}</Text>
          {currentCycle.description && (
            <Text style={styles.description}>{currentCycle.description}</Text>
          )}

          <View style={styles.statusRow}>
            <Text style={styles.label}>Status:</Text>
            <Text style={[styles.statusValue, getStatusStyle(currentCycle.status)]}>
              {currentCycle.status.replace('_', ' ').toUpperCase()}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.label}>Start Date:</Text>
            <Text style={styles.value}>
              {new Date(currentCycle.start_date).toLocaleDateString()}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>End Date:</Text>
            <Text style={styles.value}>
              {new Date(currentCycle.end_date).toLocaleDateString()}
            </Text>
          </View>

          {currentCycle.total_weight && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Total Weight:</Text>
              <Text style={styles.value}>{currentCycle.total_weight} kg</Text>
            </View>
          )}
        </View>

        {/* Stats Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Progress</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{currentCycle.total_requests}</Text>
              <Text style={styles.statLabel}>Total Requests</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, {color: '#10B981'}]}>
                {currentCycle.completed_requests}
              </Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, {color: '#F59E0B'}]}>
                {currentCycle.total_requests - currentCycle.completed_requests}
              </Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
          </View>

          {currentCycle.total_requests > 0 && (
            <>
              <View style={styles.progressContainer}>
                <View
                  style={[
                    styles.progressBar,
                    {width: `${completionRate}%`},
                  ]}
                />
              </View>
              <Text style={styles.progressText}>{completionRate}% Complete</Text>
            </>
          )}

          <TouchableOpacity style={styles.viewRequestsButton} onPress={handleViewRequests}>
            <Text style={styles.viewRequestsText}>
              View Requests ({requests.length})
            </Text>
            <Text style={styles.viewRequestsArrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* Actions Card */}
        {transitions.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Actions</Text>
            <View style={styles.actionsContainer}>
              {transitions.map((transition, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.actionButton,
                    {backgroundColor: transition.color},
                    (updating || !isOnline) && styles.actionButtonDisabled,
                  ]}
                  onPress={() => handleStatusChange(transition.next, transition.label)}
                  disabled={updating || !isOnline}
                >
                  {updating ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={styles.actionButtonText}>{transition.label}</Text>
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

        {currentCycle.status === 'completed' && (
          <View style={styles.completedBanner}>
            <Text style={styles.completedIcon}>✅</Text>
            <Text style={styles.completedText}>This cycle has been completed</Text>
          </View>
        )}

        {currentCycle.status === 'cancelled' && (
          <View style={styles.cancelledBanner}>
            <Text style={styles.cancelledIcon}>❌</Text>
            <Text style={styles.cancelledText}>This cycle has been cancelled</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function getStatusStyle(status: string) {
  const colors: Record<string, {color: string; backgroundColor: string}> = {
    scheduled: {color: '#3B82F6', backgroundColor: '#DBEAFE'},
    in_progress: {color: '#F59E0B', backgroundColor: '#FEF3C7'},
    washing: {color: '#06B6D4', backgroundColor: '#CFFAFE'},
    drying: {color: '#6366F1', backgroundColor: '#E0E7FF'},
    ready: {color: '#10B981', backgroundColor: '#D1FAE5'},
    completed: {color: '#059669', backgroundColor: '#D1FAE5'},
    cancelled: {color: '#EF4444', backgroundColor: '#FEE2E2'},
  };
  return colors[status] || {color: '#6B7280', backgroundColor: '#F3F4F6'};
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
  cycleName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '700',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 16,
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1E56D9',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
  },
  progressContainer: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#1E56D9',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
  },
  viewRequestsButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    padding: 14,
    borderRadius: 8,
  },
  viewRequestsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E56D9',
  },
  viewRequestsArrow: {
    fontSize: 18,
    color: '#1E56D9',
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
  completedBanner: {
    backgroundColor: '#D1FAE5',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  completedText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#059669',
  },
  cancelledBanner: {
    backgroundColor: '#FEE2E2',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelledIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  cancelledText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EF4444',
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
});
