import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import {useRoute, RouteProp} from '@react-navigation/native';
import {useLaundryStore} from '../../store/laundry';

type LaundryDetailRouteProp = RouteProp<{params: {cycleId: string}}, 'params'>;

const LaundryDetail: React.FC = () => {
  const route = useRoute<LaundryDetailRouteProp>();
  const {cycleId} = route.params;
  const {fetchLaundryCycle, laundryCycle, loading} = useLaundryStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (cycleId) {
      fetchLaundryCycle(cycleId);
    }
  }, [cycleId, fetchLaundryCycle]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchLaundryCycle(cycleId);
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh laundry cycle details');
    } finally {
      setRefreshing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return '#4CAF50';
      case 'scheduled':
        return '#FF9800';
      case 'in_progress':
        return '#2196F3';
      case 'completed':
        return '#757575';
      default:
        return '#757575';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading && !laundryCycle) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading laundry cycle details...</Text>
      </View>
    );
  }

  if (!laundryCycle) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Laundry cycle not found</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      <View style={styles.header}>
        <Text style={styles.cycleName}>{laundryCycle.name}</Text>
        <View
          style={[
            styles.statusBadge,
            {backgroundColor: getStatusColor(laundryCycle.status)},
          ]}>
          <Text style={styles.statusText}>
            {laundryCycle.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Schedule</Text>
        <View style={styles.timeRow}>
          <View style={styles.timeItem}>
            <Text style={styles.timeLabel}>Start</Text>
            <Text style={styles.timeValue}>
              {formatDate(laundryCycle.start_date)}
            </Text>
          </View>
          <View style={styles.timeItem}>
            <Text style={styles.timeLabel}>End</Text>
            <Text style={styles.timeValue}>
              {formatDate(laundryCycle.end_date)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Progress</Text>
        <View style={styles.progressContainer}>
          <View style={styles.progressStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{laundryCycle.completed_requests}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{laundryCycle.total_requests}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {laundryCycle.total_requests > 0
                  ? Math.round((laundryCycle.completed_requests / laundryCycle.total_requests) * 100)
                  : 0}%
              </Text>
              <Text style={styles.statLabel}>Progress</Text>
            </View>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${
                    laundryCycle.total_requests > 0
                      ? (laundryCycle.completed_requests / laundryCycle.total_requests) * 100
                      : 0
                  }%`,
                },
              ]}
            />
          </View>
        </View>
      </View>

      {laundryCycle.description && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.descriptionText}>{laundryCycle.description}</Text>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cycle Details</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Cycle ID</Text>
          <Text style={styles.detailValue}>#{laundryCycle.id}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Status</Text>
          <Text style={styles.detailValue}>{laundryCycle.status}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Created</Text>
          <Text style={styles.detailValue}>
            {formatDate(laundryCycle.created_at)}
          </Text>
        </View>
      </View>
    </ScrollView>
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
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cycleName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeItem: {
    flex: 1,
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  timeValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  progressContainer: {
    marginTop: 10,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E56D9',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1E56D9',
    borderRadius: 4,
  },
  descriptionText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
});

export default LaundryDetail;
