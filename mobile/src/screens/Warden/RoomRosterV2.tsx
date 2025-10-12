import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  FlatList,
} from 'react-native';
import { useWarden } from '../../store/wardenV2';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { WardenStackParamList } from '../../navigation/WardenNavigator';

type RoomRosterV2RouteProp = RouteProp<WardenStackParamList, 'RoomRosterV2'>;

const RoomRosterV2: React.FC = () => {
  const route = useRoute<RoomRosterV2RouteProp>();
  const { sessionId, roomId, roomName, readOnly = false } = route.params;
  const navigation = useNavigation();
  const { roster, loading, mark, submit, loadRoster } = useWarden();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadRoster(sessionId, roomId);
  }, [sessionId, roomId, loadRoster]);

  const handleMark = async (studentId: number, markType: 'present' | 'absent') => {
    try {
      await mark(sessionId, roomId, studentId, markType);
    } catch (error) {
      Alert.alert('Error', 'Failed to mark attendance');
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const success = await submit(sessionId, roomId);
      if (success) {
        Alert.alert('Success', 'Room attendance submitted successfully', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        Alert.alert('Error', 'Failed to submit room attendance');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to submit room attendance');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevealUID = async (student: any) => {
    // TODO: Implement OTP flow for UID reveal
    Alert.alert(
      'UID Reveal',
      'This feature requires step-up authentication. Implementation pending.',
      [{ text: 'OK' }]
    );
  };

  const getMarkButtonStyle = (student: any, markType: 'present' | 'absent') => {
    const isSelected = student.mark === markType;
    return [
      styles.markButton,
      {
        backgroundColor: isSelected ? '#1E56D9' : '#E7EEF9',
      }
    ];
  };

  const getMarkButtonTextStyle = (student: any, markType: 'present' | 'absent') => {
    const isSelected = student.mark === markType;
    return [
      styles.markButtonText,
      { color: isSelected ? '#fff' : '#1E56D9' }
    ];
  };

  const renderStudent = ({ item: student }: { item: any }) => (
    <View style={styles.studentCard}>
      <View style={styles.studentHeader}>
        <Text style={styles.studentName}>{student.name}</Text>
        <TouchableOpacity
          style={styles.uidButton}
          onPress={() => handleRevealUID(student)}
        >
          <Text style={styles.uidButtonText}>Tap to reveal UID</Text>
        </TouchableOpacity>
      </View>
      
      <Text style={styles.uidText}>UID: {student.uid_masked}</Text>
      
      {student.leave && (
        <View style={styles.leaveBadge}>
          <Text style={styles.leaveText}>On Leave</Text>
        </View>
      )}
      
      {!student.leave && !readOnly && (
        <View style={styles.markButtons}>
          <TouchableOpacity
            style={getMarkButtonStyle(student, 'present')}
            onPress={() => handleMark(student.student_id, 'present')}
          >
            <Text style={getMarkButtonTextStyle(student, 'present')}>Present</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={getMarkButtonStyle(student, 'absent')}
            onPress={() => handleMark(student.student_id, 'absent')}
          >
            <Text style={getMarkButtonTextStyle(student, 'absent')}>Absent</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {!student.leave && readOnly && student.mark && (
        <View style={styles.finalStatus}>
          <Text style={[styles.finalStatusText, { 
            color: student.mark === 'present' ? '#10B981' : '#EF4444' 
          }]}>
            {student.mark === 'present' ? '✅ Present' : '❌ Absent'}
          </Text>
        </View>
      )}
      
      {!student.leave && readOnly && !student.mark && (
        <View style={styles.finalStatus}>
          <Text style={[styles.finalStatusText, { color: '#F59E0B' }]}>
            ⚠️ Unmarked
          </Text>
        </View>
      )}
    </View>
  );

  const currentRoster = roster[roomId];
  const allMarked = currentRoster?.students.every(student => 
    student.leave || student.mark !== null
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.roomName}>{roomName}</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
      </View>

      {loading.roster ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E56D9" />
          <Text style={styles.loadingText}>Loading roster...</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={currentRoster?.students || []}
            keyExtractor={(item) => String(item.student_id)}
            renderItem={renderStudent}
            style={styles.studentsList}
            showsVerticalScrollIndicator={false}
          />
          
          {!readOnly && (
            <View style={styles.footer}>
              <Text style={styles.footerText}>
                {currentRoster?.students.filter(s => s.mark !== null).length || 0} / {currentRoster?.students.length || 0} marked
              </Text>
              
              <TouchableOpacity
                style={[
                  styles.submitButton,
                  { opacity: allMarked ? 1 : 0.5 }
                ]}
                onPress={handleSubmit}
                disabled={!allMarked || submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text style={styles.submitButtonText}>Submit Room</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
          
          {readOnly && (
            <View style={styles.footer}>
              <View style={styles.readOnlyBanner}>
                <Text style={styles.readOnlyText}>
                  📋 Read-only view - This session is closed
                </Text>
              </View>
            </View>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  roomName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
  },
  backButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  backButtonText: {
    color: '#1E56D9',
    fontSize: 16,
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  studentsList: {
    flex: 1,
    padding: 16,
  },
  studentCard: {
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
  studentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  uidButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    backgroundColor: '#FEF3C7',
  },
  uidButtonText: {
    fontSize: 12,
    color: '#92400E',
    fontWeight: '500',
  },
  uidText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  leaveBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEE2E2',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  leaveText: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '500',
  },
  markButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  markButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  markButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  footerText: {
    fontSize: 14,
    color: '#6B7280',
  },
  submitButton: {
    backgroundColor: '#1E56D9',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  finalStatus: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
    alignSelf: 'flex-start',
  },
  finalStatusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  readOnlyBanner: {
    flex: 1,
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
  },
  readOnlyText: {
    color: '#92400E',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default RoomRosterV2;
