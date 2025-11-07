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
import { useWardenStore } from '../../store/warden';

const AttendanceSessionToday: React.FC = () => {
  const { session, rooms, loading, error, loadToday, loadRooms, clearError } = useWardenStore();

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
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.title}>Today's Attendance Session</Text>
      
      <View style={styles.sessionCard}>
        <View style={styles.sessionHeader}>
          <Text style={styles.hostelName}>{session.hostel?.name || 'Unknown Hostel'}</Text>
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
            ⏰ {formatTime(session.start_time)} - {formatTime(session.end_time)}
          </Text>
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
            <TouchableOpacity key={room.id} style={styles.roomCard}>
              <View style={styles.roomHeader}>
                <Text style={styles.roomNumber}>Room {room.number}</Text>
                <Text style={styles.roomCapacity}>Capacity: {room.capacity}</Text>
              </View>
              <Text style={styles.roomType}>{room.room_type}</Text>
              {room.beds && (
                <Text style={styles.bedsInfo}>
                  {room.beds.filter(bed => bed.status === 'occupied').length} / {room.beds.length} beds occupied
                </Text>
              )}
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
    backgroundColor: '#F9FAFB',
  },
  contentContainer: {
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 32,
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
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 16,
  },
  refreshButton: {
    backgroundColor: '#1E56D9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  refreshButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  sessionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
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
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  sessionDetails: {
    gap: 8,
  },
  dateText: {
    fontSize: 14,
    color: '#374151',
  },
  timeText: {
    fontSize: 14,
    color: '#374151',
  },
  actionsContainer: {
    marginBottom: 16,
  },
  roomsButton: {
    backgroundColor: '#1E56D9',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  roomsButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  roomsContainer: {
    marginBottom: 16,
  },
  roomsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  roomCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  roomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  roomNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  roomCapacity: {
    fontSize: 12,
    color: '#6B7280',
  },
  roomType: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  bedsInfo: {
    fontSize: 12,
    color: '#6B7280',
  },
  infoContainer: {
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    padding: 12,
  },
  infoText: {
    color: '#1E40AF',
    fontSize: 14,
    lineHeight: 20,
  },
});

export default AttendanceSessionToday;
