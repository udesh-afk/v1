import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  TouchableOpacity,
} from 'react-native';
import {useRoute, RouteProp} from '@react-navigation/native';
import {useSportsStore} from '../../store/sports';

type SportsDetailRouteProp = RouteProp<{params: {eventId: string}}, 'params'>;

const SportsDetail: React.FC = () => {
  const route = useRoute<SportsDetailRouteProp>();
  const {eventId} = route.params;
  const {fetchSportsEvent, sportsEvent, loading} = useSportsStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (eventId) {
      fetchSportsEvent(eventId);
    }
  }, [eventId, fetchSportsEvent]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchSportsEvent(eventId);
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh sports event details');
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleEnroll = () => {
    Alert.alert(
      'Enroll in Event',
      'This will enroll you in the sports event. Continue?',
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Enroll', onPress: () => {
          // TODO: Implement enrollment logic
          Alert.alert('Success', 'You have been enrolled in the event!');
        }},
      ]
    );
  };

  if (loading && !sportsEvent) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading sports event details...</Text>
      </View>
    );
  }

  if (!sportsEvent) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Sports event not found</Text>
      </View>
    );
  }

  const canEnroll = sportsEvent.status === 'active' && 
                   sportsEvent.current_participants < sportsEvent.max_participants;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      <View style={styles.header}>
        <Text style={styles.eventName}>{sportsEvent.name}</Text>
        <View
          style={[
            styles.statusBadge,
            {backgroundColor: getStatusColor(sportsEvent.status)},
          ]}>
          <Text style={styles.statusText}>
            {sportsEvent.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.descriptionText}>{sportsEvent.description}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Schedule</Text>
        <View style={styles.timeRow}>
          <View style={styles.timeItem}>
            <Text style={styles.timeLabel}>Start</Text>
            <Text style={styles.timeValue}>
              {formatDate(sportsEvent.start_date)}
            </Text>
          </View>
          <View style={styles.timeItem}>
            <Text style={styles.timeLabel}>End</Text>
            <Text style={styles.timeValue}>
              {formatDate(sportsEvent.end_date)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Location</Text>
        <Text style={styles.locationText}>{sportsEvent.location}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Participants</Text>
        <View style={styles.participantsContainer}>
          <View style={styles.participantsStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{sportsEvent.current_participants}</Text>
              <Text style={styles.statLabel}>Enrolled</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{sportsEvent.max_participants}</Text>
              <Text style={styles.statLabel}>Max</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {sportsEvent.max_participants > 0
                  ? Math.round((sportsEvent.current_participants / sportsEvent.max_participants) * 100)
                  : 0}%
              </Text>
              <Text style={styles.statLabel}>Full</Text>
            </View>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${
                    sportsEvent.max_participants > 0
                      ? (sportsEvent.current_participants / sportsEvent.max_participants) * 100
                      : 0
                  }%`,
                },
              ]}
            />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Event Details</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Event ID</Text>
          <Text style={styles.detailValue}>#{sportsEvent.id}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Status</Text>
          <Text style={styles.detailValue}>{sportsEvent.status}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Created</Text>
          <Text style={styles.detailValue}>
            {formatDate(sportsEvent.created_at)}
          </Text>
        </View>
      </View>

      {canEnroll && (
        <View style={styles.section}>
          <TouchableOpacity style={styles.enrollButton} onPress={handleEnroll}>
            <Text style={styles.enrollButtonText}>Enroll in Event</Text>
          </TouchableOpacity>
        </View>
      )}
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
  eventName: {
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
  descriptionText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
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
  locationText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  participantsContainer: {
    marginTop: 10,
  },
  participantsStats: {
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
  enrollButton: {
    backgroundColor: '#1E56D9',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignItems: 'center',
  },
  enrollButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SportsDetail;
