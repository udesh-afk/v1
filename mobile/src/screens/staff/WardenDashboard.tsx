import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { DashboardStats, GatePass, Complaint, Request } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { format } from 'date-fns';
import { StatusBadge, Card, CardContent, ComplaintSkeleton } from '../../components';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { theme } from '../../theme/theme';
import { colors } from '../../theme/colors';
import { hapticService } from '../../services/haptic.service';
import { useOfflineQueue } from '../../hooks/useOfflineQueue';
import { OfflineIndicator } from '../../components/shared/OfflineIndicator';

export const WardenDashboard = ({ navigation }: any) => {
  const { user, logout } = useAuthStore();
  const { addAction, isOnline } = useOfflineQueue();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [pendingApprovals, setPendingApprovals] = useState<GatePass[]>([]);
  const [recentComplaints, setRecentComplaints] = useState<Complaint[]>([]);
  const [todayRequests, setTodayRequests] = useState<Request[]>([]);
  const [unmarkedCount, setUnmarkedCount] = useState<number>(0);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [dashboardData, approvalsData, complaintsData, requestsData, unmarkedData] = await Promise.all([
        apiService.get<{ data: DashboardStats }>(APP_CONFIG.ENDPOINTS.DASHBOARD),
        apiService.get<{ data: GatePass[] }>(`${APP_CONFIG.ENDPOINTS.OUTPASSES}?status=pending`),
        apiService.get<{ data: Complaint[] }>(`${APP_CONFIG.ENDPOINTS.TICKETS}?limit=5`),
        apiService.get<{ data: Request[] }>(`${APP_CONFIG.ENDPOINTS.WARDEN_REQUESTS}?today=true&limit=5`),
        apiService.get<{ data: any[], count?: number }>(APP_CONFIG.ENDPOINTS.WARDEN_UNMARKED).catch(() => ({ data: [], count: 0 })),
      ]);

      setStats(dashboardData.data);
      setPendingApprovals(approvalsData.data);
      setRecentComplaints(complaintsData.data);
      setTodayRequests(requestsData.data);
      setUnmarkedCount(unmarkedData.count ?? unmarkedData.data?.length ?? 0);
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      // Mock data for demo
      setStats({
        total_students: 50,
        present_today: 48,
        absent_today: 2,
        active_gate_passes: 3,
        pending_complaints: 2,
        pending_approvals: 2,
      });
      setUnmarkedCount(0);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  const handleApproval = async (passId: number, action: 'approve' | 'reject') => {
    try {
      const payload = {
        approved_by: user?.name,
        role: 'warden',
        action: action,
      };

      if (isOnline) {
        await apiService.put(`/outpasses/${passId}/${action}`, payload);
        Alert.alert('Success', `Gate pass ${action}d successfully`);
        fetchDashboardData();
      } else {
        await addAction('gatepass_approval', {
          pass_id: passId,
          ...payload
        });
        Alert.alert('Offline', `Gate pass ${action} queued for sync when online`);
        // Update local state optimistically
        setPendingApprovals(prev => prev.filter(pass => pass.id !== passId));
      }
    } catch (error) {
      console.error('Approval error:', error);
      // Queue for offline sync even on error
      await addAction('gatepass_approval', {
        pass_id: passId,
        approved_by: user?.name,
        role: 'warden',
        action: action,
      });
      Alert.alert('Queued', `Failed to ${action} gate pass. Added to offline queue.`);
    }
  };

  const StatCard = ({ title, value, icon, color = theme.colors.primary }: any) => (
    <Card style={styles.statCard} variant="outlined">
      <CardContent>
        <View style={styles.statHeader}>
          <Ionicons name={icon} size={20} color={color} />
          <Text style={styles.statTitle}>{title}</Text>
        </View>
        <Text style={styles.statValue}>{value}</Text>
      </CardContent>
    </Card>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      <OfflineIndicator />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello,</Text>
          <Text style={styles.userName}>{user?.name}</Text>
          <Text style={styles.userRole}>Warden</Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            hapticService.onButtonPress();
            handleLogout();
          }}
          style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={20} color={theme.colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Requests Raised Today */}
      {todayRequests.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Requests Raised Today</Text>
          {todayRequests.slice(0, 4).map((request) => (
            <View key={request.id} style={styles.requestCard}>
              <View style={styles.requestHeader}>
                <View style={styles.requestTypeContainer}>
                  <Text style={styles.requestType}>{request.type.replace('_', ' ').toUpperCase()}</Text>
                </View>
                <View
                  style={[
                    styles.priorityBadge,
                    {
                      backgroundColor:
                        request.priority === 'high'
                          ? colors.error
                          : request.priority === 'medium'
                          ? colors.warning
                          : colors.success,
                    },
                  ]}>
                  <Text style={styles.priorityText}>{request.priority.toUpperCase()}</Text>
                </View>
              </View>
              <Text style={styles.requestTitle}>{request.title}</Text>
              <Text style={styles.requestDescription} numberOfLines={2}>
                {request.description}
              </Text>
              <Text style={styles.requestStudent}>
                {request.student_name} • {request.hostel_name}
              </Text>
              <Text style={styles.requestTime}>
                {format(new Date(request.created_at), 'HH:mm')}
              </Text>
            </View>
          ))}
          {todayRequests.length > 4 && (
            <TouchableOpacity
              style={styles.viewAllButton}
              onPress={() => {
                hapticService.onButtonPress();
                navigation.navigate('WardenRequests');
              }}>
              <Ionicons name="arrow-forward" size={16} color={theme.colors.primary} />
              <Text style={styles.viewAllText}>View All ({todayRequests.length})</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Loading State */}
      {loading && <ComplaintSkeleton count={6} />}

      {/* Statistics */}
      {stats && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hostel Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Total Students"
              value={stats.total_students || 0}
              icon="people-outline"
              color={theme.colors.info}
            />
            <StatCard
              title="Present Today"
              value={stats.present_today || 0}
              icon="checkmark-circle-outline"
              color={theme.colors.success}
            />
            <StatCard
              title="Absent Today"
              value={stats.absent_today || 0}
              icon="close-circle-outline"
              color={theme.colors.error}
            />
            <StatCard
              title="Active Gate Passes"
              value={stats.active_gate_passes || 0}
              icon="log-out-outline"
              color={theme.colors.warning}
            />
          </View>
        </View>
      )}

      {/* Unmarked Students Badge - Phase 1.5 */}
      {unmarkedCount > 0 && (
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.unmarkedBadge}
            onPress={() => {
              // Navigate to attendance screen or show unmarked students list
              navigation.navigate('WardenStudents');
            }}>
            <View style={styles.unmarkedBadgeContent}>
              <Ionicons name="alert-circle" size={24} color={colors.error} />
              <View style={styles.unmarkedBadgeText}>
                <Text style={styles.unmarkedBadgeTitle}>Unmarked Students</Text>
                <Text style={styles.unmarkedBadgeSubtitle}>
                  {unmarkedCount} student{unmarkedCount !== 1 ? 's' : ''} need attendance marking
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* Pending Approvals */}
      {pendingApprovals.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pending Gate Pass Approvals</Text>
          {pendingApprovals.slice(0, 3).map((pass) => (
            <View key={pass.id} style={styles.approvalCard}>
              <View style={styles.approvalHeader}>
                <View>
                  <Text style={styles.approvalStudent}>{pass.student_name}</Text>
                  <Text style={styles.approvalHostel}>{pass.hostel_name}</Text>
                </View>
                <Text style={styles.approvalTime}>
                  {format(new Date(pass.created_at), 'HH:mm')}
                </Text>
              </View>
              <Text style={styles.approvalPurpose}>{pass.purpose}</Text>
              <Text style={styles.approvalDetails}>
                {format(new Date(pass.out_date), 'MMM dd')} {pass.out_time} -{' '}
                {format(new Date(pass.expected_in_date), 'MMM dd')} {pass.expected_in_time}
              </Text>
              <View style={styles.approvalActions}>
                <TouchableOpacity
                  style={[styles.approvalButton, styles.rejectButton]}
                  onPress={() => handleApproval(pass.id, 'reject')}>
                  <Text style={styles.rejectButtonText}>Reject</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.approvalButton, styles.approveButton]}
                  onPress={() => handleApproval(pass.id, 'approve')}>
                  <Text style={styles.approveButtonText}>Approve</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
          {pendingApprovals.length > 3 && (
            <TouchableOpacity
              style={styles.viewAllButton}
              onPress={() => navigation.navigate('GatePassApproval')}>
              <Text style={styles.viewAllText}>View All ({pendingApprovals.length})</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Recent Complaints */}
      {recentComplaints.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Complaints</Text>
          {recentComplaints.map((complaint) => (
            <View key={complaint.id} style={styles.complaintCard}>
              <View style={styles.complaintHeader}>
                <Text style={styles.complaintCategory}>{complaint.category}</Text>
                <View
                  style={[
                    styles.complaintPriorityBadge,
                    {
                      backgroundColor:
                        complaint.priority === 'high'
                          ? colors.error
                          : complaint.priority === 'medium'
                          ? colors.warning
                          : colors.success,
                    },
                  ]}>
                  <Text style={styles.complaintPriorityText}>
                    {complaint.priority.toUpperCase()}
                  </Text>
                </View>
              </View>
              <Text style={styles.complaintDescription} numberOfLines={2}>
                {complaint.description}
              </Text>
              <Text style={styles.complaintStudent}>
                {complaint.student_name} • {complaint.hostel_name}
              </Text>
              <Text style={styles.complaintDate}>
                {format(new Date(complaint.created_at), 'MMM dd, HH:mm')}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Quick Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Stats</Text>
        <View style={styles.quickStats}>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatNumber}>98%</Text>
            <Text style={styles.quickStatLabel}>Attendance Rate</Text>
          </View>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatNumber}>3</Text>
            <Text style={styles.quickStatLabel}>Pending Approvals</Text>
          </View>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatNumber}>2</Text>
            <Text style={styles.quickStatLabel}>Active Complaints</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.primary,
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    color: colors.surface,
    fontSize: 16,
  },
  userName: {
    color: colors.surface,
    fontSize: 24,
    fontWeight: 'bold',
  },
  userRole: {
    color: colors.surface,
    fontSize: 14,
    opacity: 0.8,
  },
  logoutButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutText: {
    color: colors.surface,
    fontWeight: '600',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: colors.surface,
    width: '48%',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  statTitle: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  approvalCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  approvalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  approvalStudent: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  approvalHostel: {
    fontSize: 14,
    color: colors.textMuted,
  },
  approvalTime: {
    fontSize: 12,
    color: colors.textMuted,
  },
  approvalPurpose: {
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  approvalDetails: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 12,
  },
  approvalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  approvalButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  rejectButton: {
    backgroundColor: colors.error,
  },
  approveButton: {
    backgroundColor: colors.success,
  },
  rejectButtonText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '600',
  },
  approveButtonText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '600',
  },
  requestCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  requestTypeContainer: {
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  requestType: {
    color: colors.surface,
    fontSize: 10,
    fontWeight: '600',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    color: colors.surface,
    fontSize: 10,
    fontWeight: '600',
  },
  requestTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  requestDescription: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: 8,
  },
  requestStudent: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 4,
  },
  requestTime: {
    fontSize: 12,
    color: colors.textMuted,
  },
  viewAllButton: {
    alignItems: 'center',
    padding: 12,
  },
  viewAllText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  complaintCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  complaintHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  complaintCategory: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  complaintPriorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  complaintPriorityText: {
    color: colors.surface,
    fontSize: 10,
    fontWeight: '600',
  },
  complaintDescription: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: 8,
  },
  complaintStudent: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 4,
  },
  complaintDate: {
    fontSize: 12,
    color: colors.textMuted,
  },
  quickStats: {
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-around',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  quickStatItem: {
    alignItems: 'center',
  },
  quickStatNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.success,
    marginBottom: 4,
  },
  quickStatLabel: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  unmarkedBadge: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.error,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  unmarkedBadgeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  unmarkedBadgeText: {
    flex: 1,
    marginLeft: 12,
  },
  unmarkedBadgeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  unmarkedBadgeSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
  },
});
