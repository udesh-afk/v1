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
import {useSportsStore} from '../../store/sports';

interface SportsEvent {
  id: string;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  location: string;
  max_participants: number;
  current_participants: number;
  status: 'active' | 'upcoming' | 'completed' | 'cancelled';
}

const SportsList: React.FC = () => {
  const navigation = useNavigation();
  const {fetchSportsEvents, sportsEvents, loading} = useSportsStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchSportsEvents({active: true});
  }, [fetchSportsEvents]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchSportsEvents({active: true});
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh sports events');
    } finally {
      setRefreshing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return '#4CAF50';
      case 'upcoming':
        return '#FF9800';
      case 'completed':
        return '#757575';
      case 'cancelled':
        return '#F44336';
      default:
        return '#757575';
    }
  };

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleEventPress = (event: SportsEvent) => {
    navigation.navigate('SportsDetail', {eventId: event.id});
  };

  const renderEventItem = ({item}: {item: SportsEvent}) => (
    <TouchableOpacity
      style={styles.eventItem}
      onPress={() => handleEventPress(item)}>
      <View style={styles.eventHeader}>
        <Text style={styles.eventName}>{item.name}</Text>
        <View
          style={[
            styles.statusBadge,
            {backgroundColor: getStatusColor(item.status)},
          ]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>
      
      <Text style={styles.eventDescription} numberOfLines={2}>
        {item.description}
      </Text>
      
      <View style={styles.eventDetails}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Date</Text>
          <Text style={styles.detailValue}>
            {formatDate(item.start_date)}
          </Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Location</Text>
          <Text style={styles.detailValue}>{item.location}</Text>
        </View>
      </View>
      
      <View style={styles.participantsContainer}>
        <View style={styles.participantsInfo}>
          <Text style={styles.participantsText}>
            {item.current_participants}/{item.max_participants} participants
          </Text>
        </View>
        <View style={styles.participantsBar}>
          <View
            style={[
              styles.participantsFill,
              {
                width: `${
                  item.max_participants > 0
                    ? (item.current_participants / item.max_participants) * 100
                    : 0
                }%`,
              },
            ]}
          />
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading && !sportsEvents.length) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading sports events...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Sports Events</Text>
        <Text style={styles.headerSubtitle}>
          {sportsEvents.length} active events
        </Text>
      </View>

      <FlatList
        data={sportsEvents}
        keyExtractor={(item) => item.id}
        renderItem={renderEventItem}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No active sports events</Text>
            <Text style={styles.emptySubtext}>
              New events will appear here when scheduled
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
  eventItem: {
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
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  eventName: {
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
  eventDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    lineHeight: 20,
  },
  eventDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  participantsContainer: {
    marginTop: 10,
  },
  participantsInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  participantsText: {
    fontSize: 14,
    color: '#666',
  },
  participantsBar: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  participantsFill: {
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

export default SportsList;
