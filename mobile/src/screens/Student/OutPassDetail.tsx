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
import {StudentStackParamList} from '../../navigation/StudentNavigator';
import {useStudentStore} from '../../store/student';

type OutPassDetailRouteProp = RouteProp<StudentStackParamList, 'OutPassDetail'>;

const OutPassDetail: React.FC = () => {
  const route = useRoute<OutPassDetailRouteProp>();
  const {outpassId} = route.params;
  const {fetchOutPass, outpassDetail, loading} = useStudentStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (outpassId) {
      fetchOutPass(outpassId);
    }
  }, [outpassId, fetchOutPass]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchOutPass(outpassId);
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh out-pass details');
    } finally {
      setRefreshing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return '#4CAF50';
      case 'pending':
        return '#FF9800';
      case 'rejected':
        return '#F44336';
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

  if (loading && !outpassDetail) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading out-pass details...</Text>
      </View>
    );
  }

  if (!outpassDetail) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Out-pass not found</Text>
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
        <View style={styles.statusContainer}>
          <View
            style={[
              styles.statusBadge,
              {backgroundColor: getStatusColor(outpassDetail.status)},
            ]}>
            <Text style={styles.statusText}>
              {outpassDetail.status.toUpperCase()}
            </Text>
          </View>
        </View>
        <Text style={styles.reason}>{outpassDetail.reason}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Time Window</Text>
        <View style={styles.timeRow}>
          <View style={styles.timeItem}>
            <Text style={styles.timeLabel}>From</Text>
            <Text style={styles.timeValue}>
              {formatDate(outpassDetail.requested_at)}
            </Text>
          </View>
          <View style={styles.timeItem}>
            <Text style={styles.timeLabel}>Until</Text>
            <Text style={styles.timeValue}>
              {formatDate(outpassDetail.valid_until)}
            </Text>
          </View>
        </View>
      </View>

      {outpassDetail.note && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notes</Text>
          <Text style={styles.noteText}>{outpassDetail.note}</Text>
        </View>
      )}

      {outpassDetail.decided_at && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Decision</Text>
          <Text style={styles.decisionText}>
            {outpassDetail.status === 'approved' ? 'Approved' : 'Rejected'} on{' '}
            {formatDate(outpassDetail.decided_at)}
          </Text>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Request Details</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Request ID</Text>
          <Text style={styles.detailValue}>#{outpassDetail.id}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Requested</Text>
          <Text style={styles.detailValue}>
            {formatDate(outpassDetail.requested_at)}
          </Text>
        </View>
        {outpassDetail.overnight && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Overnight</Text>
            <Text style={styles.detailValue}>Yes</Text>
          </View>
        )}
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
  },
  statusContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  reason: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    color: '#333',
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
  noteText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  decisionText: {
    fontSize: 14,
    color: '#333',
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

export default OutPassDetail;
