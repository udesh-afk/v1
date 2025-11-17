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
import { DashboardHeader } from '../../components/shared/DashboardHeader';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { DashboardStats } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { format, formatDistanceToNow } from 'date-fns';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { theme } from '../../theme/theme';
import { colors } from '../../theme/colors';
import { getGreeting } from '../../utils/greeting.util';

interface ChecklistStatus {
  id: number;
  status: 'pending' | 'submitted' | 'approved' | 'sent_back';
  completed_tasks: number;
  total_tasks: number;
}

interface Request {
  id: number;
  title?: string;
  issue?: string;
  description?: string;
  student_name: string;
  room_number?: string;
  status: 'open' | 'pending' | 'in_progress' | 'resolved' | 'closed' | 'completed';
  created_at: string;
}

export const RMSupervisorDashboard = ({ navigation }: any) => {
  const { user, logout } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [checklistStatus, setChecklistStatus] = useState<ChecklistStatus | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<Request[]>([]);
  const [ticketCounts, setTicketCounts] = useState({
    open: 0,
    in_progress: 0,
    completed: 0,
  });

  const fetchDashboardData = async () => {
    try {
      const [dashboardResponse, checklistResponse, requestsResponse] = await Promise.all([
        apiService.get<{ data: DashboardStats }>(APP_CONFIG.ENDPOINTS.DASHBOARD),
        apiService.get<{ data: any }>(`${APP_CONFIG.ENDPOINTS.ADMIN_CHECKLISTS}/today`).catch(() => null),
        apiService.get<{ data: Request[] }>(`${APP_CONFIG.ENDPOINTS.TICKETS}?category=maintenance`).catch(() => ({ data: [] })),
      ]);
      setStats(dashboardResponse.data);
      
      if (checklistResponse?.data) {
        setChecklistStatus({
          id: checklistResponse.data.id,
          status: checklistResponse.data.status,
          completed_tasks: checklistResponse.data.completed_tasks || 0,
          total_tasks: checklistResponse.data.total_tasks || 0,
        });
      } else {
        setChecklistStatus({
          id: 1,
          status: 'pending',
          completed_tasks: 0,
          total_tasks: 8,
        });
      }

      // Process requests
      const requestsData = requestsResponse.data || [];
      setRequests(requestsData.slice(0, 5));
      
      const counts = {
        open: requestsData.filter((r: Request) => r.status === 'open' || r.status === 'pending').length,
        in_progress: requestsData.filter((r: Request) => r.status === 'in_progress').length,
        completed: requestsData.filter((r: Request) => r.status === 'resolved' || r.status === 'closed' || r.status === 'completed').length,
      };
      setTicketCounts(counts);
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      setStats({
        total_students: 150,
        present_today: 142,
        absent_today: 8,
        active_gate_passes: 12,
        pending_complaints: 5,
      });
      setChecklistStatus({
        id: 1,
        status: 'pending',
        completed_tasks: 0,
        total_tasks: 8,
      });
      setRequests([]);
      setTicketCounts({ open: 0, in_progress: 0, completed: 0 });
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

  const StatCard = ({ title, value, icon, color = theme.colors.success }: any) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statHeader}>
        <Ionicons name={icon} size={20} color={color} style={styles.statIcon} />
        <Text style={styles.statTitle}>{title}</Text>
      </View>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      <DashboardHeader
        title="Repair & Maintenance"
        onNotificationPress={() => navigation.navigate('NotificationsAndAnnouncements')}
      />

      {/* User Info Card */}
      <View style={styles.userInfoCard}>
        <Text style={styles.greetingText}>{getGreeting()}</Text>
        <Text style={styles.userNameText}>{user?.name || 'Rajesh Kumar'}</Text>
        <View style={styles.userDetailsRow}>
          <View style={styles.userDetailItem}>
            <Text style={styles.userDetailLabel}>Role</Text>
            <Text style={styles.userDetailValue}>RM Supervisor</Text>
          </View>
          <View style={styles.userDetailItem}>
            <Text style={styles.userDetailLabel}>Department</Text>
            <Text style={styles.userDetailValue}>Repair & Maintenance</Text>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Profile')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(255, 152, 0, 0.1)' }]}>
              <MaterialIcons name="person" size={24} color="#FF9800" />
            </View>
            <Text style={styles.actionText}>Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('RMSupervisorChecklist')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(76, 175, 80, 0.1)' }]}>
              <MaterialIcons name="assignment" size={24} color={theme.colors.success} />
            </View>
            <Text style={styles.actionText}>Checklist</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('RMSupervisorRequests')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(33, 150, 243, 0.1)' }]}>
              <MaterialIcons name="list" size={24} color="#2196F3" />
            </View>
            <Text style={styles.actionText}>Requests</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('NotificationsAndAnnouncements')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(156, 39, 176, 0.1)' }]}>
              <MaterialIcons name="notifications" size={24} color="#9C27B0" />
            </View>
            <Text style={styles.actionText} numberOfLines={2}>
              Notifications & Announcements
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Statistics */}
      {stats && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Repair Requests"
              value="12"
              icon="construct-outline"
              color="#4CAF50"
            />
            <StatCard
              title="Completed"
              value="8"
              icon="checkmark-circle-outline"
              color="#2196F3"
            />
            <StatCard
              title="Pending"
              value="4"
              icon="time-outline"
              color="#FF9800"
            />
            <StatCard
              title="Staff On Duty"
              value="6"
              icon="people-outline"
              color="#9C27B0"
            />
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: '#0A1A3A',
    paddingHorizontal: 24,
    paddingBottom: 16,
    alignItems: 'center',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
    minWidth: 0,
  },
  logoImage: {
    width: 40,
    height: 40,
    marginRight: 12,
  },
  appTitle: {
    color: colors.white,
    fontSize: 18,
    fontWeight: 'bold',
    lineHeight: 24,
    flexShrink: 1,
  },
  notificationButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 24,
    flexShrink: 0,
  },
  userInfoCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 0,
    borderRadius: 12,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  greetingText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 8,
  },
  userNameText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  userDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 16,
  },
  userDetailItem: {
    flex: 1,
  },
  userDetailLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
    fontWeight: '500',
  },
  userDetailValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  ticketStatsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  ticketStatCard: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  ticketStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 4,
  },
  ticketStatLabel: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  recentRequestCard: {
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
  recentRequestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  recentRequestInfo: {
    flex: 1,
    marginRight: 12,
  },
  recentRequestIssue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  recentRequestStudent: {
    fontSize: 14,
    color: colors.textMuted,
  },
  recentRequestStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  recentRequestStatusText: {
    color: colors.surface,
    fontSize: 10,
    fontWeight: '600',
  },
  recentRequestFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recentRequestTime: {
    fontSize: 12,
    color: colors.textMuted,
  },
  viewButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  viewButtonText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    backgroundColor: colors.surface,
    padding: 40,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: colors.textMuted,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    backgroundColor: '#fff',
    width: '48%',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
    textAlign: 'center',
    lineHeight: 20,
  },
  actionSubtext: {
    fontSize: 12,
    color: '#666',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: '#fff',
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
    color: '#666',
    fontWeight: '500',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  requestCard: {
    backgroundColor: '#fff',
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
  requestRoom: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  priorityBadge: {
    backgroundColor: '#f44336',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  requestType: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  requestDetails: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  requestTime: {
    fontSize: 12,
    color: '#999',
  },
  quickStats: {
    backgroundColor: '#fff',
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
    color: '#4CAF50',
    marginBottom: 4,
  },
  quickStatLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  checklistCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  checklistHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  checklistInfo: {
    flex: 1,
  },
  checklistTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  checklistStatusText: {
    fontSize: 14,
    color: '#666',
  },
  checklistProgress: {
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
