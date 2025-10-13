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
import {OfflineBanner} from '../../components/OfflineBanner';

const STATUS_FILTERS = [
  {label: 'Active', values: ['scheduled', 'in_progress', 'washing', 'drying', 'ready']},
  {label: 'Completed', values: ['completed']},
  {label: 'All', values: []},
];

export default function LaundryList({navigation}: any) {
  const {cycles, loading, error, fetchCycles, clearError, isOnline, offlineQueue} = useLaundryStore();
  const [filterIndex, setFilterIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    const filter = STATUS_FILTERS[filterIndex];
    await fetchCycles(filter.values.length > 0 ? filter.values : undefined);
  };

  useEffect(() => {
    loadData();
  }, [filterIndex]);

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

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      scheduled: '#3B82F6',
      in_progress: '#F59E0B',
      washing: '#06B6D4',
      drying: '#6366F1',
      ready: '#10B981',
      completed: '#059669',
      cancelled: '#EF4444',
    };
    return colors[status] || '#6B7280';
  };

  const getStatusIcon = (status: string) => {
    const icons: Record<string, string> = {
      scheduled: '📅',
      in_progress: '▶️',
      washing: '🫧',
      drying: '💨',
      ready: '✅',
      completed: '✔️',
      cancelled: '❌',
    };
    return icons[status] || '⚪';
  };

  const renderEmpty = () => {
    if (loading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🧺</Text>
        <Text style={styles.emptyTitle}>No Laundry Cycles</Text>
        <Text style={styles.emptyText}>
          {filterIndex === 0
            ? 'No active cycles at the moment'
            : 'No cycles in this category'}
        </Text>
      </View>
    );
  };

  const renderCycle = ({item}: any) => {
    const completionRate =
      item.total_requests > 0
        ? Math.round((item.completed_requests / item.total_requests) * 100)
        : 0;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('LaundryDetail', {id: item.id})}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardIcon}>{getStatusIcon(item.status)}</Text>
            <Text style={styles.cardTitle}>{item.name}</Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              {backgroundColor: getStatusColor(item.status) + '20'},
            ]}
          >
            <Text
              style={[styles.statusText, {color: getStatusColor(item.status)}]}
            >
              {item.status.replace('_', ' ').toUpperCase()}
            </Text>
          </View>
        </View>

        {item.description && (
          <Text style={styles.description}>{item.description}</Text>
        )}

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{item.total_requests}</Text>
            <Text style={styles.statLabel}>Total Requests</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{item.completed_requests}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{completionRate}%</Text>
            <Text style={styles.statLabel}>Progress</Text>
          </View>
        </View>

        {completionRate > 0 && (
          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressBar,
                {
                  width: `${completionRate}%`,
                  backgroundColor: getStatusColor(item.status),
                },
              ]}
            />
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            📅 {new Date(item.start_date).toLocaleDateString()}
          </Text>
          {item.total_weight && (
            <Text style={styles.footerText}>⚖️ {item.total_weight} kg</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <OfflineBanner isOnline={isOnline} offlineQueue={offlineQueue} />

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {STATUS_FILTERS.map((filter, index) => (
          <TouchableOpacity
            key={filter.label}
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
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E56D9" />
          <Text style={styles.loadingText}>Loading cycles...</Text>
        </View>
      ) : (
        <FlatList
          data={cycles}
          keyExtractor={item => String(item.id)}
          renderItem={renderCycle}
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
  filterContainer: {
    flexDirection: 'row',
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
    marginBottom: 8,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cardIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    marginTop: 8,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 12,
  },
  progressBar: {
    height: '100%',
    borderRadius: 2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  footerText: {
    fontSize: 12,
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
