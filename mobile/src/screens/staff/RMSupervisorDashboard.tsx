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
import { DashboardStats } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { format } from 'date-fns';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { theme } from '../../theme/theme';

interface ChecklistStatus {
  id: number;
  status: 'pending' | 'submitted' | 'approved' | 'sent_back';
  completed_tasks: number;
  total_tasks: number;
}

export const RMSupervisorDashboard = ({ navigation }: any) => {
  const { user, logout } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [checklistStatus, setChecklistStatus] = useState<ChecklistStatus | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [dashboardResponse, checklistResponse] = await Promise.all([
        apiService.get<{ data: DashboardStats }>(APP_CONFIG.ENDPOINTS.DASHBOARD),
        apiService.get<{ data: any }>(`${APP_CONFIG.ENDPOINTS.ADMIN_CHECKLISTS}/today`).catch(() => null),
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
        // Mock checklist status
        setChecklistStatus({
          id: 1,
          status: 'pending',
          completed_tasks: 0,
          total_tasks: 8,
        });
      }
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      // Mock data for demo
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

  const StatCard = ({ title, value, icon, color = '#4CAF50' }: any) => (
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
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello,</Text>
          <Text style={styles.userName}>{user?.name}</Text>
          <Text style={styles.userRole}>RM Supervisor</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Room Management Operations</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('RoomAllocation')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(63, 81, 181, 0.1)' }]}>
              <Ionicons name="home-outline" size={24} color="#3F51B5" />
            </View>
            <Text style={styles.actionText}>Room</Text>
            <Text style={styles.actionSubtext}>Allocation</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('RoomTransfer')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(0, 150, 136, 0.1)' }]}>
              <Ionicons name="swap-horizontal-outline" size={24} color="#009688" />
            </View>
            <Text style={styles.actionText}>Room</Text>
            <Text style={styles.actionSubtext}>Transfer</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('RoomVacancy')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(96, 125, 139, 0.1)' }]}>
              <Ionicons name="clipboard-outline" size={24} color="#607D8B" />
            </View>
            <Text style={styles.actionText}>Room</Text>
            <Text style={styles.actionSubtext}>Vacancy</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('RoomMaintenance')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(255, 152, 0, 0.1)' }]}>
              <Ionicons name="construct-outline" size={24} color={theme.colors.warning} />
            </View>
            <Text style={styles.actionText}>Room</Text>
            <Text style={styles.actionSubtext}>Maintenance</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('RoomInspection')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(103, 58, 183, 0.1)' }]}>
              <Ionicons name="search-outline" size={24} color="#673AB7" />
            </View>
            <Text style={styles.actionText}>Room</Text>
            <Text style={styles.actionSubtext}>Inspection</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('ChecklistDetail')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(76, 175, 80, 0.1)' }]}>
              <Ionicons name="clipboard-outline" size={24} color={theme.colors.success} />
            </View>
            <Text style={styles.actionText}>Today's Checklist</Text>
            <Text style={styles.actionSubtext}>Daily Tasks</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('TicketList')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(121, 85, 72, 0.1)' }]}>
              <Ionicons name="ticket-outline" size={24} color="#795548" />
            </View>
            <Text style={styles.actionText}>Tickets</Text>
            <Text style={styles.actionSubtext}>Manage Issues</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('TicketCreate')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(0, 150, 136, 0.1)' }]}>
              <Ionicons name="add-circle-outline" size={24} color="#009688" />
            </View>
            <Text style={styles.actionText}>New Ticket</Text>
            <Text style={styles.actionSubtext}>Report Issue</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Reports')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(0, 150, 136, 0.1)' }]}>
              <Ionicons name="bar-chart-outline" size={24} color="#009688" />
            </View>
            <Text style={styles.actionText}>Reports</Text>
            <Text style={styles.actionSubtext}>Analytics</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Today's Checklist Status */}
      {checklistStatus && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Checklist</Text>
          <TouchableOpacity
            style={styles.checklistCard}
            onPress={() => navigation.navigate('ChecklistDetail')}
          >
            <View style={styles.checklistHeader}>
              <View style={styles.checklistInfo}>
                <Text style={styles.checklistTitle}>Daily Maintenance Checklist</Text>
                <Text style={styles.checklistStatusText}>
                  {checklistStatus.status === 'pending' ? 'Pending' :
                   checklistStatus.status === 'submitted' ? 'Submitted' :
                   checklistStatus.status === 'approved' ? 'Approved' :
                   'Needs Review'}
                </Text>
              </View>
              <Ionicons
                name={checklistStatus.status === 'approved' ? 'checkmark-circle' : 'clipboard-outline'}
                size={32}
                color={
                  checklistStatus.status === 'approved' ? theme.colors.success :
                  checklistStatus.status === 'submitted' ? theme.colors.info :
                  checklistStatus.status === 'sent_back' ? theme.colors.warning :
                  theme.colors.textSecondary
                }
              />
            </View>
            <View style={styles.checklistProgress}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.round((checklistStatus.completed_tasks / checklistStatus.total_tasks) * 100)}%`,
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>
                {checklistStatus.completed_tasks} of {checklistStatus.total_tasks} tasks completed
              </Text>
            </View>
            {checklistStatus.status === 'pending' && (
              <TouchableOpacity
                style={styles.startButton}
                onPress={() => navigation.navigate('ChecklistDetail')}
              >
                <Text style={styles.startButtonText}>Start Checklist</Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Statistics */}
      {stats && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Room Status Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Total Rooms"
              value="120"
              icon="home-outline"
              color="#2196F3"
            />
            <StatCard
              title="Occupied"
              value="95"
              icon="people-outline"
              color="#4CAF50"
            />
            <StatCard
              title="Vacant"
              value="25"
              icon="remove-circle-outline"
              color="#FF9800"
            />
            <StatCard
              title="Under Maintenance"
              value="3"
              icon="construct-outline"
              color="#f44336"
            />
          </View>
        </View>
      )}

      {/* Recent Allocations */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Room Allocations</Text>
        <View style={styles.allocationCard}>
          <View style={styles.allocationHeader}>
            <Text style={styles.allocationRoom}>Room 101 - Hostel A</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>ALLOCATED</Text>
            </View>
          </View>
          <Text style={styles.allocationStudent}>John Doe</Text>
          <Text style={styles.allocationDetails}>
            Student ID: 2024001 • Course: Computer Science
          </Text>
          <Text style={styles.allocationTime}>
            Allocated: {format(new Date(), 'MMM dd, HH:mm')}
          </Text>
        </View>

        <View style={styles.allocationCard}>
          <View style={styles.allocationHeader}>
            <Text style={styles.allocationRoom}>Room 205 - Hostel B</Text>
            <View style={[styles.statusBadge, { backgroundColor: '#FF9800' }]}>
              <Text style={styles.statusText}>PENDING</Text>
            </View>
          </View>
          <Text style={styles.allocationStudent}>Jane Smith</Text>
          <Text style={styles.allocationDetails}>
            Student ID: 2024002 • Course: Electronics
          </Text>
          <Text style={styles.allocationTime}>
            Requested: {format(new Date(), 'MMM dd, HH:mm')}
          </Text>
        </View>
      </View>

      {/* Room Availability */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Room Availability</Text>
        <View style={styles.availabilityCard}>
          <View style={styles.availabilityHeader}>
            <Text style={styles.availabilityTitle}>Hostel A</Text>
            <Text style={styles.availabilityCount}>15/60 Available</Text>
          </View>
          <View style={styles.availabilityBar}>
            <View style={[styles.availabilityFill, { width: '75%' }]} />
          </View>
          <Text style={styles.availabilityText}>75% Occupancy Rate</Text>
        </View>

        <View style={styles.availabilityCard}>
          <View style={styles.availabilityHeader}>
            <Text style={styles.availabilityTitle}>Hostel B</Text>
            <Text style={styles.availabilityCount}>10/60 Available</Text>
          </View>
          <View style={styles.availabilityBar}>
            <View style={[styles.availabilityFill, { width: '83%' }]} />
          </View>
          <Text style={styles.availabilityText}>83% Occupancy Rate</Text>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Monthly Summary</Text>
        <View style={styles.quickStats}>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatNumber}>45</Text>
            <Text style={styles.quickStatLabel}>New Allocations</Text>
          </View>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatNumber}>12</Text>
            <Text style={styles.quickStatLabel}>Transfers</Text>
          </View>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatNumber}>98%</Text>
            <Text style={styles.quickStatLabel}>Occupancy Rate</Text>
          </View>
        </View>
      </View>
    </ScrollView>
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
  greeting: {
    color: '#fff',
    fontSize: 16,
  },
  userName: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  userRole: {
    color: '#fff',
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
    color: '#fff',
    fontWeight: '600',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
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
  allocationCard: {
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
  allocationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  allocationRoom: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  statusBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  allocationStudent: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  allocationDetails: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  allocationTime: {
    fontSize: 12,
    color: '#999',
  },
  availabilityCard: {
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
  availabilityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  availabilityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  availabilityCount: {
    fontSize: 14,
    color: '#666',
  },
  availabilityBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    marginBottom: 8,
  },
  availabilityFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  availabilityText: {
    fontSize: 12,
    color: '#666',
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
