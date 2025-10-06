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
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {WardenStackParamList} from '../../navigation/WardenNavigator';
import {useWardenStore} from '../../store/warden';

type SessionHistoryNavigationProp = NativeStackNavigationProp<
  WardenStackParamList,
  'SessionHistory'
>;

interface SessionItem {
  id: string;
  date: string;
  status: 'open' | 'closed';
  total_rooms: number;
  completed_rooms: number;
  attendance_percentage: number;
}

const SessionHistory: React.FC = () => {
  const navigation = useNavigation<SessionHistoryNavigationProp>();
  const {fetchSessionHistory, sessionHistory, loading} = useWardenStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchSessionHistory('7d');
  }, [fetchSessionHistory]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchSessionHistory('7d');
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh session history');
    } finally {
      setRefreshing(false);
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'open' ? '#4CAF50' : '#757575';
  };

  const getStatusText = (status: string) => {
    return status === 'open' ? 'Open' : 'Closed';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    }
  };

  const handleSessionPress = (session: SessionItem) => {
    if (session.status === 'open') {
      navigation.navigate('RoomRoster', {sessionId: session.id});
    } else {
      Alert.alert(
        'Session Closed',
        'This session is already closed. You can view the attendance details.',
        [
          {text: 'View Details', onPress: () => navigation.navigate('RoomRoster', {sessionId: session.id})},
          {text: 'Cancel', style: 'cancel'},
        ]
      );
    }
  };

  const renderSessionItem = ({item}: {item: SessionItem}) => (
    <TouchableOpacity
      style={styles.sessionItem}
      onPress={() => handleSessionPress(item)}>
      <View style={styles.sessionHeader}>
        <Text style={styles.sessionDate}>{formatDate(item.date)}</Text>
        <View
          style={[
            styles.statusBadge,
            {backgroundColor: getStatusColor(item.status)},
          ]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>
      
      <View style={styles.sessionStats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{item.completed_rooms}/{item.total_rooms}</Text>
          <Text style={styles.statLabel}>Rooms</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{item.attendance_percentage}%</Text>
          <Text style={styles.statLabel}>Attendance</Text>
        </View>
      </View>
      
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            {width: `${item.attendance_percentage}%`},
          ]}
        />
      </View>
    </TouchableOpacity>
  );

  if (loading && !sessionHistory.length) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading session history...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Past 7 Days</Text>
        <Text style={styles.headerSubtitle}>
          {sessionHistory.length} sessions found
        </Text>
      </View>

      <FlatList
        data={sessionHistory}
        keyExtractor={(item) => item.id}
        renderItem={renderSessionItem}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No sessions found</Text>
            <Text style={styles.emptySubtext}>
              Sessions will appear here once attendance is taken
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
  sessionItem: {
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
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sessionDate: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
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
  sessionStats: {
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

export default SessionHistory;
