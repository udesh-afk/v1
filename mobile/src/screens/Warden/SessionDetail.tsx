import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { useWarden } from '../../store/wardenV2';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp, NavigationProp } from '@react-navigation/native';
import type { WardenStackParamList } from '../../navigation/WardenNavigator';

type SessionDetailRouteProp = RouteProp<WardenStackParamList, 'SessionDetail'>;
type SessionDetailNavigationProp = NavigationProp<WardenStackParamList>;

const SessionDetail: React.FC = () => {
  const route = useRoute<SessionDetailRouteProp>();
  const { sessionId, sessionDate } = route.params;
  const navigation = useNavigation<SessionDetailNavigationProp>();
  const { session, rooms, loading, error, loadSpecificSession, loadRooms, clearError } = useWarden();

  useEffect(() => {
    loadSpecificSession(sessionId);
  }, [sessionId, loadSpecificSession]);

  useEffect(() => {
    if (session && session.id === sessionId) {
      loadRooms(sessionId);
    }
  }, [session, sessionId, loadRooms]);

  useEffect(() => {
    if (error) {
      Alert.alert('Error', error, [{ text: 'OK', onPress: clearError }]);
    }
  }, [error, clearError]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      weekday: 'long',
    });
  };

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10B981';
      case 'scheduled': return '#F59E0B';
      case 'closed': return '#6B7280';
      default: return '#6B7280';
    }
  };

  const navigateToRoom = (room: any) => {
    const isReadOnly = session?.status === 'closed';
    navigation.navigate('RoomRosterV2', {
      sessionId: session?.id || sessionId,
      roomId: room.room_id,
      roomName: room.room,
      readOnly: isReadOnly,
    });
  };

  if (loading.session && !session) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
        <Text style={styles.loadingText}>Loading session...</Text>
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyTitle}>Session Not Found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>Session Details</Text>
      
      <View style={styles.sessionCard}>
        <View style={styles.sessionHeader}>
          <Text style={styles.dateText}>{formatDate(session.date)}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(session.status) }]}>
            <Text style={styles.statusText}>{session.status.toUpperCase()}</Text>
          </View>
        </View>
        
        <Text style={styles.timeText}>
          ⏰ {formatTime(session.window.start)} - {formatTime(session.window.end)}
        </Text>

        {/* Session counts */}
        <View style={styles.countsContainer}>
          <View style={styles.countItem}>
            <Text style={styles.countNumber}>{session.counts.total}</Text>
            <Text style={styles.countLabel}>Total</Text>
          </View>
          <View style={styles.countItem}>
            <Text style={[styles.countNumber, { color: '#10B981' }]}>{session.counts.present}</Text>
            <Text style={styles.countLabel}>Present</Text>
          </View>
          <View style={styles.countItem}>
            <Text style={[styles.countNumber, { color: '#EF4444' }]}>{session.counts.absent}</Text>
            <Text style={styles.countLabel}>Absent</Text>
          </View>
          <View style={styles.countItem}>
            <Text style={[styles.countNumber, { color: '#F59E0B' }]}>{session.counts.unmarked}</Text>
            <Text style={styles.countLabel}>Unmarked</Text>
          </View>
        </View>

        {session.status === 'closed' && (
          <View style={styles.closedBanner}>
            <Text style={styles.closedText}>
              ℹ️ This session is closed. You can view the records but cannot make changes.
            </Text>
          </View>
        )}
      </View>

      {loading.rooms ? (
        <ActivityIndicator size="large" color="#1E56D9" style={{ marginTop: 20 }} />
      ) : rooms.length > 0 ? (
        <View style={styles.roomsContainer}>
          <Text style={styles.roomsTitle}>Rooms ({rooms.length})</Text>
          {rooms.map((room) => (
            <TouchableOpacity 
              key={room.room_id} 
              style={styles.roomCard}
              onPress={() => navigateToRoom(room)}
            >
              <View style={styles.roomHeader}>
                <Text style={styles.roomNumber}>{room.room}</Text>
                <Text style={styles.roomCapacity}>Total: {room.counts.total}</Text>
              </View>
              
              <View style={styles.roomStats}>
                <Text style={styles.roomStat}>Present: {room.counts.present}</Text>
                <Text style={styles.roomStat}>Absent: {room.counts.absent}</Text>
                <Text style={styles.roomStat}>Unmarked: {room.counts.unmarked}</Text>
              </View>
              
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { width: `${room.percent_complete}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.progressText}>{room.percent_complete.toFixed(1)}% complete</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No rooms found for this session</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  backButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
  },
  backButtonText: {
    color: '#1E56D9',
    fontSize: 16,
    fontWeight: '500',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  sessionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  timeText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  countsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  countItem: {
    alignItems: 'center',
  },
  countNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  countLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  closedBanner: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
  },
  closedText: {
    color: '#92400E',
    fontSize: 14,
    lineHeight: 20,
  },
  roomsContainer: {
    marginBottom: 20,
  },
  roomsTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  roomCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  roomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  roomNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  roomCapacity: {
    fontSize: 14,
    color: '#6B7280',
  },
  roomStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  roomStat: {
    fontSize: 14,
    color: '#6B7280',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    marginRight: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1E56D9',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#6B7280',
    minWidth: 60,
  },
});

export default SessionDetail;

