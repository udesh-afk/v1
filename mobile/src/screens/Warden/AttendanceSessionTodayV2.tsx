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
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import type { WardenStackParamList } from '../../navigation/WardenNavigator';

type AttendanceNavigationProp = NavigationProp<WardenStackParamList>;

const AttendanceSessionTodayV2: React.FC = () => {
  const navigation = useNavigation<AttendanceNavigationProp>();
  const { session, rooms, loading, error, loadToday, loadRooms, clearError } = useWarden();

  useEffect(() => {
    loadToday();
  }, [loadToday]);

  useEffect(() => {
    if (error) {
      Alert.alert('Error', error, [{ text: 'OK', onPress: clearError }]);
    }
  }, [error, clearError]);

  const handleLoadRooms = async () => {
    if (session) {
      await loadRooms(session.id);
    }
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
    if (!session?.id) return;
    navigation.navigate('RoomRosterV2', {
      sessionId: session.id,
      roomId: room.room_id,
      roomName: room.room,
      readOnly: false,
    });
  };

  if (loading.session) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
        <Text style={styles.loadingText}>Loading today's session...</Text>
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyTitle}>No Active Session</Text>
        <Text style={styles.emptyText}>
          There's no attendance session scheduled for today.
        </Text>
        <TouchableOpacity style={styles.refreshButton} onPress={loadToday}>
          <Text style={styles.refreshButtonText}>Refresh</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Today's Attendance Session</Text>
      
      <View style={styles.sessionCard}>
        <View style={styles.sessionHeader}>
          <Text style={styles.hostelName}>Hostel ID: {session.hostel_id}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(session.status) }]}>
            <Text style={styles.statusText}>{session.status.toUpperCase()}</Text>
          </View>
        </View>
        
        <View style={styles.sessionDetails}>
          <Text style={styles.dateText}>
            📅 {new Date(session.date).toLocaleDateString('en-IN', {
              timeZone: 'Asia/Kolkata',
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </Text>
          
          <Text style={styles.timeText}>
            ⏰ {formatTime(session.window.start)} - {formatTime(session.window.end)}
          </Text>
        </View>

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
      </View>

      {session.status === 'active' && (
        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={styles.roomsButton} 
            onPress={handleLoadRooms}
            disabled={loading.rooms}
          >
            {loading.rooms ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={styles.roomsButtonText}>Load Rooms</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {rooms.length > 0 && (
        <View style={styles.roomsContainer}>
          <Text style={styles.roomsTitle}>Available Rooms</Text>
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
      )}

      {session.status === 'scheduled' && (
        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>
            ℹ️ This session is scheduled but not yet active. 
            Attendance marking will be available when the session starts.
          </Text>
        </View>
      )}

      {session.status === 'closed' && (
        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>
            ℹ️ This session has been closed. Attendance marking is no longer available.
          </Text>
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 20,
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
  hostelName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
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
  sessionDetails: {
    marginBottom: 16,
  },
  dateText: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 4,
  },
  timeText: {
    fontSize: 16,
    color: '#6B7280',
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
  actionsContainer: {
    marginBottom: 20,
  },
  roomsButton: {
    backgroundColor: '#1E56D9',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  roomsButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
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
  infoContainer: {
    backgroundColor: '#FEF3C7',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  infoText: {
    color: '#92400E',
    fontSize: 14,
    lineHeight: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 24,
  },
  refreshButton: {
    backgroundColor: '#1E56D9',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  refreshButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
});

export default AttendanceSessionTodayV2;
