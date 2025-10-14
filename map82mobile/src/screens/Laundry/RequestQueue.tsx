import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import {useLaundryStore} from '../../store/laundry';
import type {LaundryRequestStatus} from '../../api/laundry';
import {OfflineBanner} from '../../components/OfflineBanner';

const STATUS_FILTERS: {label: string; values: LaundryRequestStatus[]}[] = [
  {label: 'Pending', values: ['pending', 'scheduled']},
  {label: 'In Progress', values: ['collected', 'washing', 'drying']},
  {label: 'Ready', values: ['ready']},
  {label: 'Completed', values: ['delivered', 'completed']},
  {label: 'All', values: []},
];

export default function RequestQueue({route, navigation}: any) {
  const {cycleId, cycleName} = route.params;
  const {requests, loading, error, fetchRequests, clearError, isOnline, offlineQueue} = useLaundryStore();
  const [filterIndex, setFilterIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    await fetchRequests(cycleId);
  };

  useEffect(() => {
    loadData();
  }, [cycleId]);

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

  const getStatusIcon = (status: LaundryRequestStatus) => {
    const icons: Record<LaundryRequestStatus, string> = {
      pending: '⏳',
      scheduled: '📅',
      collected: '📦',
      washing: '🫧',
      drying: '💨',
      ready: '✅',
      delivered: '✔️',
      completed: '✔️',
      cancelled: '❌',
      lost: '🔍',
      damaged: '⚠️',
    };
    return icons[status] || '⚪';
  };

  const filteredRequests = filterIndex === STATUS_FILTERS.length - 1
    ? requests
    : requests.filter(req => {
        const filter = STATUS_FILTERS[filterIndex];
        return filter.values.includes(req.status);
      });

  const renderEmpty = () => {
    if (loading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>📋</Text>
        <Text style={styles.emptyTitle}>No Requests</Text>
        <Text style={styles.emptyText}>
          {filterIndex === STATUS_FILTERS.length - 1
            ? 'No requests in this cycle yet'
            : `No ${STATUS_FILTERS[filterIndex].label.toLowerCase()} requests`}
        </Text>
      </View>
    );
  };

  const renderRequest = ({item}: any) => {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('RequestDetail', {requestId: item.id})}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardIcon}>{getStatusIcon(item.status)}</Text>
            <View style={styles.studentInfo}>
              <Text style={styles.studentName}>
                {item.student?.name || `Student #${item.student_id}`}
              </Text>
              {item.student?.room_number && (
                <Text style={styles.roomNumber}>Room: {item.student.room_number}</Text>
              )}
            </View>
          </View>
          <View
            style={[
              styles.statusBadge,
              {backgroundColor: getStatusColor(item.status) + '20'},
            ]}
          >
            <Text style={[styles.statusText, {color: getStatusColor(item.status)}]}>
              {item.status.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Items</Text>
            <Text style={styles.detailValue}>{item.items_count || 0}</Text>
          </View>
          {item.weight && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Weight</Text>
              <Text style={styles.detailValue}>{item.weight} kg</Text>
            </View>
          )}
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Created</Text>
            <Text style={styles.detailValue}>
              {new Date(item.created_at).toLocaleDateString()}
            </Text>
          </View>
        </View>

        {(item.collection_notes || item.delivery_notes) && (
          <View style={styles.notesContainer}>
            <Text style={styles.notesIcon}>📝</Text>
            <Text style={styles.notesText} numberOfLines={2}>
              {item.collection_notes || item.delivery_notes}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <OfflineBanner isOnline={isOnline} offlineQueue={offlineQueue} />

      {/* Cycle Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{cycleName}</Text>
        <Text style={styles.headerSubtitle}>
          {filteredRequests.length} of {requests.length} requests
        </Text>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          data={STATUS_FILTERS}
          keyExtractor={(item) => item.label}
          showsHorizontalScrollIndicator={false}
          renderItem={({item, index}) => (
            <TouchableOpacity
              style={[
                styles.filterTab,
                filterIndex === index && styles.filterTabActive,
              ]}
              onPress={() => setFilterIndex(index)}
            >
              <Text
                style={[
                  styles.filterText,
                  filterIndex === index && styles.filterTextActive,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E56D9" />
          <Text style={styles.loadingText}>Loading requests...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredRequests}
          keyExtractor={item => String(item.id)}
          renderItem={renderRequest}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#1E56D9"
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#FFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  filterContainer: {
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterTab: {
    marginRight: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  filterTabActive: {
    backgroundColor: '#1E56D9',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  filterTextActive: {
    color: '#FFF',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cardIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  roomNumber: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  notesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 8,
    borderRadius: 8,
    marginTop: 12,
  },
  notesIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  notesText: {
    flex: 1,
    fontSize: 13,
    color: '#6B7280',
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
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
});

