import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useLaundryStore} from '../../store/laundry';

interface LaundryCycle {
  id: string;
  name: string;
  status: 'open' | 'scheduled' | 'in_progress' | 'completed';
  start_date: string;
  end_date: string;
  total_requests: number;
  completed_requests: number;
}

const LaundryList: React.FC = () => {
  const navigation = useNavigation();
  const {fetchLaundryCycles, laundryCycles, loading} = useLaundryStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchLaundryCycles(['open', 'scheduled']);
  }, [fetchLaundryCycles]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchLaundryCycles(['open', 'scheduled']);
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh laundry cycles');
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

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleCyclePress = (cycle: LaundryCycle) => {
    navigation.navigate('LaundryDetail', {cycleId: cycle.id});
  };

  const renderCycleItem = ({item}: {item: LaundryCycle}) => (
    <TouchableOpacity
      style={styles.cycleItem}
      onPress={() => handleCyclePress(item)}>
      <View style={styles.cycleHeader}>
        <Text style={styles.cycleName}>{item.name}</Text>
        <View
          style={[
            styles.statusBadge,
            {backgroundColor: getStatusColor(item.status)},
          ]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>
      
      <View style={styles.cycleDates}>
        <Text style={styles.dateText}>
          {formatDate(item.start_date)} - {formatDate(item.end_date)}
        </Text>
      </View>
      
      <View style={styles.cycleStats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{item.completed_requests}/{item.total_requests}</Text>
          <Text style={styles.statLabel}>Requests</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {item.total_requests > 0 ? Math.round((item.completed_requests / item.total_requests) * 100) : 0}%
          </Text>
          <Text style={styles.statLabel}>Complete</Text>
        </View>
      </View>
      
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${
                item.total_requests > 0
                  ? (item.completed_requests / item.total_requests) * 100
                  : 0
              }%`,
            },
          ]}
        />
      </View>
    </TouchableOpacity>
  );

  if (loading && !laundryCycles.length) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading laundry cycles...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Laundry Cycles</Text>
        <Text style={styles.headerSubtitle}>
          {laundryCycles.length} active cycles
        </Text>
      </View>

      <FlatList
        data={laundryCycles}
        keyExtractor={(item) => item.id}
        renderItem={renderCycleItem}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No active laundry cycles</Text>
            <Text style={styles.emptySubtext}>
              New cycles will appear here when scheduled
            </Text>
          </View>
        }
      />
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
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  listContainer: {
    padding: 15,
  },
  cycleItem: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 10,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cycleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cycleName: {
    fontSize: 18,
    fontWeight: '600',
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
  cycleDates: {
    marginBottom: 15,
  },
  dateText: {
    fontSize: 14,
    color: '#666',
  },
  cycleStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E56D9',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1E56D9',
    borderRadius: 3,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

export default LaundryList;
