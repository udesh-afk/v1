import React, {useEffect} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {useRectorStore} from '../../store/rector';
import {OfflineBanner} from '../../components/OfflineBanner';

const HostelHealth = () => {
  const {
    hostelHealth,
    fetchingHealth,
    lastError,
    fetchHostelHealth,
    isOnline,
    offlineQueue,
  } = useRectorStore();

  useEffect(() => {
    fetchHostelHealth();
  }, []);

  useEffect(() => {
    if (lastError) {
      Alert.alert('Error', lastError);
    }
  }, [lastError]);

  const renderItem = ({item}: {item: any}) => {
    return (
      <View style={styles.card}>
        <Text style={styles.hostelName}>{item.hostel_name}</Text>

        <View style={styles.metricsContainer}>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Open Incidents:</Text>
            <View
              style={[
                styles.metricBadge,
                item.open_incidents > 0 && styles.errorBadge,
              ]}>
              <Text
                style={[
                  styles.metricValue,
                  item.open_incidents > 0 && styles.errorText,
                ]}>
                {item.open_incidents}
              </Text>
            </View>
          </View>

          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Maintenance Pending:</Text>
            <View style={styles.metricBadge}>
              <Text style={styles.metricValue}>
                {item.maintenance_pending}
              </Text>
            </View>
          </View>

          {item.last_inspection && (
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>Last Inspection:</Text>
              <Text style={styles.metricValue}>
                {new Date(item.last_inspection).toLocaleDateString()}
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (fetchingHealth && hostelHealth.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <OfflineBanner isOnline={isOnline} offlineQueue={offlineQueue} />

      {hostelHealth.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No Hostel Data</Text>
          <Text style={styles.emptyText}>
            No hostels configured or data not available
          </Text>
        </View>
      ) : (
        <FlatList
          data={hostelHealth}
          renderItem={renderItem}
          keyExtractor={item => item.hostel_id.toString()}
          contentContainerStyle={styles.list}
          refreshing={fetchingHealth}
          onRefresh={fetchHostelHealth}
        />
      )}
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
  hostelName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  metricsContainer: {
    gap: 12,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  metricBadge: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  errorBadge: {
    backgroundColor: '#FEE2E2',
  },
  errorText: {
    color: '#DC2626',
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
    textAlign: 'center',
  },
});

export default HostelHealth;

