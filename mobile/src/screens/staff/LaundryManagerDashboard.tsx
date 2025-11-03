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

export const LaundryManagerDashboard = ({ navigation }: any) => {
  const { user, logout } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const response = await apiService.get<{ data: DashboardStats }>(
        APP_CONFIG.ENDPOINTS.DASHBOARD
      );
      setStats(response.data);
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
          <Text style={styles.userRole}>Laundry Manager</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Laundry Operations</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('LaundryRequestList')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(0, 188, 212, 0.1)' }]}>
              <Ionicons name="shirt-outline" size={24} color="#00BCD4" />
            </View>
            <Text style={styles.actionText}>Laundry</Text>
            <Text style={styles.actionSubtext}>Requests</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('ItemTracking')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(96, 125, 139, 0.1)' }]}>
              <Ionicons name="cube-outline" size={24} color="#607D8B" />
            </View>
            <Text style={styles.actionText}>Item</Text>
            <Text style={styles.actionSubtext}>Tracking</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('StatusUpdates')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(0, 150, 136, 0.1)' }]}>
              <Ionicons name="refresh-outline" size={24} color="#009688" />
            </View>
            <Text style={styles.actionText}>Status</Text>
            <Text style={styles.actionSubtext}>Updates</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('StaffManagement')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(33, 150, 243, 0.1)' }]}>
              <Ionicons name="people-outline" size={24} color={theme.colors.info} />
            </View>
            <Text style={styles.actionText}>Staff</Text>
            <Text style={styles.actionSubtext}>Management</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('InventoryManagement')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(96, 125, 139, 0.1)' }]}>
              <Ionicons name="clipboard-outline" size={24} color="#607D8B" />
            </View>
            <Text style={styles.actionText}>Inventory</Text>
            <Text style={styles.actionSubtext}>Management</Text>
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

      {/* Statistics */}
      {stats && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Laundry Status Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Pending Requests"
              value="18"
              icon="time-outline"
              color="#FF9800"
            />
            <StatCard
              title="In Progress"
              value="12"
              icon="refresh-outline"
              color="#2196F3"
            />
            <StatCard
              title="Completed Today"
              value="25"
              icon="checkmark-circle-outline"
              color="#4CAF50"
            />
            <StatCard
              title="Ready for Pickup"
              value="8"
              icon="cube-outline"
              color="#9C27B0"
            />
          </View>
        </View>
      )}

      {/* Recent Requests */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Laundry Requests</Text>
        <View style={styles.requestCard}>
          <View style={styles.requestHeader}>
            <Text style={styles.requestStudent}>John Doe - Room 101</Text>
            <View style={styles.priorityBadge}>
              <Text style={styles.priorityText}>URGENT</Text>
            </View>
          </View>
          <Text style={styles.requestItems}>5 Shirts, 3 Pants, 2 Bed Sheets</Text>
          <Text style={styles.requestDetails}>
            Special care required for formal shirts
          </Text>
          <View style={styles.requestFooter}>
            <Text style={styles.requestTime}>
              Submitted: {format(new Date(), 'MMM dd, HH:mm')}
            </Text>
            <Text style={styles.requestStatus}>In Progress</Text>
          </View>
        </View>

        <View style={styles.requestCard}>
          <View style={styles.requestHeader}>
            <Text style={styles.requestStudent}>Jane Smith - Room 205</Text>
            <View style={[styles.priorityBadge, { backgroundColor: '#4CAF50' }]}>
              <Text style={styles.priorityText}>NORMAL</Text>
            </View>
          </View>
          <Text style={styles.requestItems}>3 T-shirts, 2 Jeans, 1 Jacket</Text>
          <Text style={styles.requestDetails}>
            Regular wash cycle
          </Text>
          <View style={styles.requestFooter}>
            <Text style={styles.requestTime}>
              Submitted: {format(new Date(), 'MMM dd, HH:mm')}
            </Text>
            <Text style={[styles.requestStatus, { color: '#4CAF50' }]}>Ready</Text>
          </View>
        </View>
      </View>

      {/* Machine Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Machine Status</Text>
        <View style={styles.machineCard}>
          <View style={styles.machineHeader}>
            <Text style={styles.machineName}>Washing Machine #1</Text>
            <View style={styles.machineStatusBadge}>
              <Text style={styles.machineStatusText}>BUSY</Text>
            </View>
          </View>
          <Text style={styles.machineDetails}>Cycle: Normal • Time Left: 25 mins</Text>
          <View style={styles.machineProgress}>
            <View style={[styles.machineProgressFill, { width: '60%' }]} />
          </View>
        </View>

        <View style={styles.machineCard}>
          <View style={styles.machineHeader}>
            <Text style={styles.machineName}>Washing Machine #2</Text>
            <View style={[styles.machineStatusBadge, { backgroundColor: '#4CAF50' }]}>
              <Text style={styles.machineStatusText}>AVAILABLE</Text>
            </View>
          </View>
          <Text style={styles.machineDetails}>Ready for next load</Text>
        </View>

        <View style={styles.machineCard}>
          <View style={styles.machineHeader}>
            <Text style={styles.machineName}>Dryer #1</Text>
            <View style={[styles.machineStatusBadge, { backgroundColor: '#FF9800' }]}>
              <Text style={styles.machineStatusText}>DRYING</Text>
            </View>
          </View>
          <Text style={styles.machineDetails}>Temperature: Medium • Time Left: 15 mins</Text>
          <View style={styles.machineProgress}>
            <View style={[styles.machineProgressFill, { width: '80%' }]} />
          </View>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Weekly Summary</Text>
        <View style={styles.quickStats}>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatNumber}>156</Text>
            <Text style={styles.quickStatLabel}>Total Requests</Text>
          </View>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatNumber}>142</Text>
            <Text style={styles.quickStatLabel}>Completed</Text>
          </View>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatNumber}>91%</Text>
            <Text style={styles.quickStatLabel}>Completion Rate</Text>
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
  requestStudent: {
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
  requestItems: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  requestDetails: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  requestFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  requestTime: {
    fontSize: 12,
    color: '#999',
  },
  requestStatus: {
    fontSize: 12,
    color: '#2196F3',
    fontWeight: '600',
  },
  machineCard: {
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
  machineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  machineName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  machineStatusBadge: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  machineStatusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  machineDetails: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  machineProgress: {
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
  },
  machineProgressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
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
});
