import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { Attendance } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';

export const AttendanceScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date());

  const fetchAttendance = async () => {
    try {
      const response = await apiService.get<{ data: Attendance[] }>(
        APP_CONFIG.ENDPOINTS.ATTENDANCE
      );
      setAttendance(response.data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
      // Mock data for demo
      setAttendance([
        {
          id: 1,
          student_id: user?.id || 1,
          date: '2025-10-01',
          status: 'present',
          marked_by: 'System',
          marked_at: '2025-10-01T08:30:00Z',
        },
        {
          id: 2,
          student_id: user?.id || 1,
          date: '2025-10-02',
          status: 'present',
          marked_by: 'System',
          marked_at: '2025-10-02T08:25:00Z',
        },
        {
          id: 3,
          student_id: user?.id || 1,
          date: '2025-10-03',
          status: 'absent',
          marked_by: 'System',
          marked_at: '2025-10-03T08:30:00Z',
        },
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAttendance();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return '#4CAF50';
      case 'absent':
        return '#f44336';
      case 'on_leave':
        return '#FF9800';
      default:
        return '#999';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present':
        return '✅';
      case 'absent':
        return '❌';
      case 'on_leave':
        return '🏠';
      default:
        return '❓';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'present':
        return 'Present';
      case 'absent':
        return 'Absent';
      case 'on_leave':
        return 'On Leave';
      default:
        return 'Unknown';
    }
  };

  // Calculate monthly statistics
  const getMonthlyStats = () => {
    const monthStart = startOfMonth(selectedMonth);
    const monthEnd = endOfMonth(selectedMonth);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

    const monthAttendance = attendance.filter(
      (record) => {
        const recordDate = new Date(record.date);
        return recordDate >= monthStart && recordDate <= monthEnd;
      }
    );

    const presentDays = monthAttendance.filter(record => record.status === 'present').length;
    const absentDays = monthAttendance.filter(record => record.status === 'absent').length;
    const leaveDays = monthAttendance.filter(record => record.status === 'on_leave').length;
    const totalDays = daysInMonth.length;

    return {
      present: presentDays,
      absent: absentDays,
      onLeave: leaveDays,
      total: totalDays,
      percentage: totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0,
    };
  };

  const stats = getMonthlyStats();

  // Generate calendar view
  const renderCalendar = () => {
    const monthStart = startOfMonth(selectedMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfMonth(monthStart);
    const endDate = endOfMonth(monthStart);
    const days = eachDayOfInterval({ start: startDate, end: endDate });

    // Get attendance for this month
    const monthAttendance = attendance.filter(
      (record) => {
        const recordDate = new Date(record.date);
        return recordDate >= startDate && recordDate <= endDate;
      }
    );

    return (
      <View style={styles.calendar}>
        <Text style={styles.calendarTitle}>
          {format(selectedMonth, 'MMMM yyyy')}
        </Text>
        <View style={styles.calendarGrid}>
          {days.map((day, index) => {
            const dayAttendance = monthAttendance.find(record =>
              isSameDay(new Date(record.date), day)
            );
            const isToday = isSameDay(day, new Date());
            const isFuture = day > new Date();

            return (
              <View key={index} style={styles.calendarDay}>
                <Text style={[
                  styles.dayNumber,
                  isToday && styles.todayDay,
                  isFuture && styles.futureDay,
                ]}>
                  {format(day, 'd')}
                </Text>
                {dayAttendance && (
                  <View style={[
                    styles.statusDot,
                    { backgroundColor: getStatusColor(dayAttendance.status) }
                  ]}>
                    <Text style={styles.statusDotIcon}>
                      {getStatusIcon(dayAttendance.status)}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Attendance</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {/* Monthly Statistics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Monthly Overview</Text>
          <View style={styles.statsCard}>
            <View style={styles.statRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.present}</Text>
                <Text style={styles.statLabel}>Present</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.absent}</Text>
                <Text style={styles.statLabel}>Absent</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.onLeave}</Text>
                <Text style={styles.statLabel}>On Leave</Text>
              </View>
            </View>
            <View style={styles.percentageContainer}>
              <Text style={styles.percentageLabel}>Attendance Rate</Text>
              <Text style={styles.percentageValue}>{stats.percentage}%</Text>
            </View>
          </View>
        </View>

        {/* Calendar View */}
        {renderCalendar()}

        {/* Recent Attendance */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Records</Text>
          {attendance.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📅</Text>
              <Text style={styles.emptyTitle}>No Attendance Records</Text>
              <Text style={styles.emptySubtitle}>
                Your attendance records will appear here
              </Text>
            </View>
          ) : (
            attendance.slice(0, 10).map((record) => (
              <View key={record.id} style={styles.recordCard}>
                <View style={styles.recordHeader}>
                  <Text style={styles.recordDate}>
                    {format(new Date(record.date), 'MMM dd, yyyy')}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(record.status) },
                    ]}>
                    <Text style={styles.statusIcon}>
                      {getStatusIcon(record.status)}
                    </Text>
                    <Text style={styles.statusText}>
                      {getStatusText(record.status)}
                    </Text>
                  </View>
                </View>
                {record.marked_by && (
                  <Text style={styles.markedBy}>
                    Marked by: {record.marked_by}
                  </Text>
                )}
                {record.marked_at && (
                  <Text style={styles.markedAt}>
                    {format(new Date(record.marked_at), 'HH:mm')}
                  </Text>
                )}
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#4CAF50',
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSpacer: {
    width: 60,
  },
  content: {
    flex: 1,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  statsCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  percentageContainer: {
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  percentageLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  percentageValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  calendar: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 16,
  },
  calendarTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  calendarDay: {
    width: '14%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    position: 'relative',
  },
  dayNumber: {
    fontSize: 14,
    color: '#333',
  },
  todayDay: {
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  futureDay: {
    color: '#ccc',
  },
  statusDot: {
    position: 'absolute',
    bottom: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusDotIcon: {
    fontSize: 8,
    color: '#fff',
  },
  emptyState: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    padding: 40,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  recordCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recordDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusIcon: {
    marginRight: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  markedBy: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  markedAt: {
    fontSize: 12,
    color: '#999',
  },
});
