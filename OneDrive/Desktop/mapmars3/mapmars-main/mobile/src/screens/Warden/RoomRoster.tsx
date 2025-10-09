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

interface RoomRosterProps {
  sessionId: string;
  roomId: string;
  roomNumber: string;
}

const RoomRoster: React.FC<RoomRosterProps> = ({ sessionId, roomId, roomNumber }) => {
  const { roster, loading, error, loadRoster, mark, submitRoom, clearError } = useWardenStore();

  useEffect(() => {
    loadRoster(sessionId, roomId);
  }, [loadRoster, sessionId, roomId]);

  useEffect(() => {
    if (error) {
      Alert.alert('Error', error, [{ text: 'OK', onPress: clearError }]);
    }
  }, [error, clearError]);

  const handleMark = async (studentId: string, status: 'present' | 'absent' | 'leave') => {
    await mark(sessionId, roomId, studentId, status);
  };

  const handleSubmitRoom = async () => {
    Alert.alert(
      'Submit Room',
      'Are you sure you want to submit the attendance for this room?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Submit', 
          style: 'default',
          onPress: () => submitRoom(sessionId, roomId)
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present': return '#10B981';
      case 'absent': return '#EF4444';
      case 'leave': return '#F59E0B';
      default: return '#6B7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present': return '✅';
      case 'absent': return '❌';
      case 'leave': return '🏠';
      default: return '⏳';
    }
  };

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading.roster) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
        <Text style={styles.loadingText}>Loading room roster...</Text>
      </View>
    );
  }

  if (!roster) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyTitle}>No Roster Data</Text>
        <Text style={styles.emptyText}>
          Unable to load roster data for Room {roomNumber}.
        </Text>
      </View>
    );
  }

  const allMarked = roster.marks.every(mark => mark.status !== 'unmarked');
  const canSubmit = allMarked && !roster.submitted;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Room {roomNumber} Roster</Text>
        {roster.submitted && (
          <View style={styles.submittedBadge}>
            <Text style={styles.submittedText}>SUBMITTED</Text>
          </View>
        )}
      </View>

      {roster.submitted && roster.submitted_at && (
        <View style={styles.submittedInfo}>
          <Text style={styles.submittedInfoText}>
            ✅ Submitted at {formatTime(roster.submitted_at)}
          </Text>
        </View>
      )}

      <View style={styles.studentsContainer}>
        {roster.marks.map((studentMark, index) => (
          <View key={studentMark.student_id} style={styles.studentCard}>
            <View style={styles.studentInfo}>
              <Text style={styles.studentName}>{studentMark.student_name}</Text>
              <Text style={styles.studentId}>ID: {studentMark.student_uid}</Text>
            </View>

            <View style={styles.statusContainer}>
              {studentMark.status !== 'unmarked' && (
                <View style={styles.currentStatus}>
                  <Text style={styles.statusIcon}>
                    {getStatusIcon(studentMark.status)}
                  </Text>
                  <Text style={[styles.statusText, { color: getStatusColor(studentMark.status) }]}>
                    {studentMark.status.toUpperCase()}
                  </Text>
                </View>
              )}

              {!roster.submitted && (
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={[styles.statusButton, styles.presentButton]}
                    onPress={() => handleMark(studentMark.student_id, 'present')}
                    disabled={loading.marking}
                  >
                    <Text style={styles.statusButtonText}>Present</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.statusButton, styles.absentButton]}
                    onPress={() => handleMark(studentMark.student_id, 'absent')}
                    disabled={loading.marking}
                  >
                    <Text style={styles.statusButtonText}>Absent</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.statusButton, styles.leaveButton]}
                    onPress={() => handleMark(studentMark.student_id, 'leave')}
                    disabled={loading.marking}
                  >
                    <Text style={styles.statusButtonText}>Leave</Text>
                  </TouchableOpacity>
                </View>
              )}

              {studentMark.marked_at && (
                <Text style={styles.markedTime}>
                  Marked at {formatTime(studentMark.marked_at)}
                </Text>
              )}
            </View>
          </View>
        ))}
      </View>

      {!roster.submitted && (
        <View style={styles.submitContainer}>
          <TouchableOpacity
            style={[styles.submitButton, !canSubmit && styles.submitButtonDisabled]}
            onPress={handleSubmitRoom}
            disabled={!canSubmit || loading.submitting}
          >
            {loading.submitting ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={styles.submitButtonText}>
                Submit Room ({roster.marks.filter(m => m.status !== 'unmarked').length}/{roster.marks.length} marked)
              </Text>
            )}
          </TouchableOpacity>

          {!allMarked && (
            <Text style={styles.submitHint}>
              Mark all students before submitting
            </Text>
          )}
        </View>
      )}

      {loading.marking && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#1E56D9" />
          <Text style={styles.loadingText}>Updating attendance...</Text>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  submittedBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  submittedText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  submittedInfo: {
    backgroundColor: '#D1FAE5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  submittedInfoText: {
    color: '#065F46',
    fontSize: 14,
    fontWeight: '500',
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
  },
  studentsContainer: {
    marginBottom: 16,
  },
  studentCard: {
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
  studentInfo: {
    marginBottom: 12,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  studentId: {
    fontSize: 14,
    color: '#6B7280',
  },
  statusContainer: {
    gap: 8,
  },
  currentStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusIcon: {
    fontSize: 16,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  statusButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    minWidth: 70,
    alignItems: 'center',
  },
  presentButton: {
    backgroundColor: '#10B981',
  },
  absentButton: {
    backgroundColor: '#EF4444',
  },
  leaveButton: {
    backgroundColor: '#F59E0B',
  },
  statusButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  markedTime: {
    fontSize: 12,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  submitContainer: {
    marginTop: 16,
  },
  submitButton: {
    backgroundColor: '#1E56D9',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  submitHint: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default RoomRoster;
