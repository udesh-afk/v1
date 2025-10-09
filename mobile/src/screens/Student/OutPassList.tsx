import React, { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useStudentStore } from '../../store/student';
import { OutPass } from '../../store/student';

const OutPassList: React.FC = () => {
  const { outpasses, loading, error, loadOutpasses, clearError } = useStudentStore();

  useEffect(() => {
    loadOutpasses();
  }, [loadOutpasses]);

  useEffect(() => {
    if (error) {
      Alert.alert('Error', error, [{ text: 'OK', onPress: clearError }]);
    }
  }, [error, clearError]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return '#10B981';
      case 'rejected': return '#EF4444';
      case 'pending': return '#F59E0B';
      case 'expired': return '#6B7280';
      default: return '#6B7280';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderOutPass = ({ item }: { item: OutPass }) => (
    <View style={styles.outpassCard}>
      <View style={styles.outpassHeader}>
        <Text style={styles.reason}>{item.reason.toUpperCase()}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>
      
      <Text style={styles.hostel}>Hostel: {item.hostel?.name || 'Unknown'}</Text>
      <Text style={styles.dates}>
        Requested: {formatDate(item.requested_at)}
      </Text>
      <Text style={styles.dates}>
        Valid Until: {formatDate(item.valid_until)}
      </Text>
      
      {item.overnight && (
        <Text style={styles.overnight}>🌙 Overnight Stay</Text>
      )}
      
      {item.note && (
        <Text style={styles.note}>Note: {item.note}</Text>
      )}
    </View>
  );

  if (loading.outpasses) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
        <Text style={styles.loadingText}>Loading out-passes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Out-Passes</Text>
      
      {outpasses.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No out-passes found</Text>
          <Text style={styles.emptySubtext}>Tap the + button to create your first out-pass</Text>
        </View>
      ) : (
        <FlatList
          data={outpasses}
          keyExtractor={(item) => item.id}
          renderItem={renderOutPass}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 16,
    color: '#6B7280',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  listContainer: {
    paddingBottom: 16,
  },
  outpassCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  outpassHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reason: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  hostel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  dates: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  overnight: {
    fontSize: 14,
    color: '#7C3AED',
    fontWeight: '500',
    marginTop: 4,
  },
  note: {
    fontSize: 14,
    color: '#374151',
    fontStyle: 'italic',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
});

export default OutPassList;
