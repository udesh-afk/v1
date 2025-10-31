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
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { APP_CONFIG } from '../../config/app.config';
import { GatePass } from '../../types';
import { format } from 'date-fns';
import { useOfflineQueue } from '../../hooks/useOfflineQueue';
import { OfflineIndicator } from '../../components/shared/OfflineIndicator';
import { OfflineSyncBanner } from '../../components/OfflineSyncBanner';
import { EmergencyExitModal } from '../../components/guard/EmergencyExitModal';

export const GuardDashboard = ({ navigation }: any) => {
  const { user, logout } = useAuthStore();
  const { addAction, isOnline } = useOfflineQueue();
  const [activeGatePasses, setActiveGatePasses] = useState<GatePass[]>([]);
  const [recentEntries, setRecentEntries] = useState<GatePass[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [emergencyExitModalVisible, setEmergencyExitModalVisible] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const [activePassesData, recentEntriesData] = await Promise.all([
        apiService.get<{ data: GatePass[] }>(`${APP_CONFIG.ENDPOINTS.OUTPASSES}?status=active`),
        apiService.get<{ data: GatePass[] }>(`${APP_CONFIG.ENDPOINTS.GATE_ENTRIES}?limit=10`),
      ]);

      setActiveGatePasses(activePassesData.data);
      setRecentEntries(recentEntriesData.data);
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      // Mock data for demo
      setActiveGatePasses([
        {
          id: 1,
          student_id: 101,
          student_name: 'John Doe',
          hostel_name: 'Hostel A',
          purpose: 'Medical emergency',
          out_date: '2025-10-15',
          out_time: '14:00',
          expected_in_date: '2025-10-15',
          expected_in_time: '18:00',
          status: 'active',
          created_at: '2025-10-15T10:30:00Z',
        },
        {
          id: 2,
          student_id: 102,
          student_name: 'Jane Smith',
          hostel_name: 'Hostel B',
          purpose: 'Family visit',
          out_date: '2025-10-15',
          out_time: '16:00',
          expected_in_date: '2025-10-16',
          expected_in_time: '09:00',
          status: 'active',
          created_at: '2025-10-15T14:00:00Z',
        },
      ]);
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

  const handleGateEntry = async (passId: number, action: 'exit' | 'entry') => {
    const payload = {
      timestamp: new Date().toISOString(),
      guard_name: user?.name,
    };

    try {
      if (isOnline) {
        await apiService.post(`/gate-passes/${passId}/${action}`, payload);
        Alert.alert('Success', `Gate ${action} recorded successfully`);
        fetchDashboardData();
      } else {
        addToQueue({
          type: action === 'exit' ? 'GATE_EXIT' : 'GATE_ENTRY',
          endpoint: `/gate-passes/${passId}/${action}`,
          method: 'POST',
          data: payload,
        });
        Alert.alert('Queued', `No network. Gate ${action} will sync when connected.`);
      }
    } catch (error) {
      addToQueue({
        type: action === 'exit' ? 'GATE_EXIT' : 'GATE_ENTRY',
        endpoint: `/gate-passes/${passId}/${action}`,
        method: 'POST',
        data: payload,
      });
      Alert.alert('Queued', `Failed to record gate ${action}. Added to offline queue.`);
    }
  };

  const isPassExpired = (pass: GatePass) => {
    const now = new Date();
    const expectedIn = new Date(`${pass.expected_in_date}T${pass.expected_in_time}`);
    return now > expectedIn;
  };

  return (
    <>
      <OfflineSyncBanner />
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
          <Text style={styles.userRole}>Security Guard</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Gate Operations</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('QRScanner')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(233, 30, 99, 0.1)' }]}>
              <Ionicons name="qr-code-outline" size={24} color="#E91E63" />
            </View>
            <Text style={styles.actionText}>QR Scanner</Text>
            <Text style={styles.actionSubtext}>Scan & Verify</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('ManualEntry')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(0, 150, 136, 0.1)' }]}>
              <Ionicons name="create-outline" size={24} color="#009688" />
            </View>
            <Text style={styles.actionText}>Manual Entry</Text>
            <Text style={styles.actionSubtext}>Enter Details</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('ActivePasses')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(63, 81, 181, 0.1)' }]}>
              <Ionicons name="log-in-outline" size={24} color="#3F51B5" />
            </View>
            <Text style={styles.actionText}>Active Passes</Text>
            <Text style={styles.actionSubtext}>View All</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('GateLogs')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(96, 125, 139, 0.1)' }]}>
              <Ionicons name="list-outline" size={24} color="#607D8B" />
            </View>
            <Text style={styles.actionText}>Gate Logs</Text>
            <Text style={styles.actionSubtext}>Today's Activity</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Emergency')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(244, 67, 54, 0.1)' }]}>
              <Ionicons name="warning-outline" size={24} color="#F44336" />
            </View>
            <Text style={styles.actionText}>Emergency</Text>
            <Text style={styles.actionSubtext}>Alert System</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Profile')}>
            <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(66, 66, 66, 0.1)' }]}>
              <Ionicons name="person-outline" size={24} color="#424242" />
            </View>
            <Text style={styles.actionText}>Profile</Text>
            <Text style={styles.actionSubtext}>Settings</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Active Gate Passes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Active Gate Passes ({activeGatePasses.length})</Text>
        {activeGatePasses.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🚪</Text>
            <Text style={styles.emptyTitle}>No Active Passes</Text>
            <Text style={styles.emptySubtitle}>
              No students currently outside the campus
            </Text>
          </View>
        ) : (
          activeGatePasses.map((pass) => (
            <View key={pass.id} style={[
              styles.passCard,
              isPassExpired(pass) && styles.expiredCard
            ]}>
              <View style={styles.passHeader}>
                <View>
                  <Text style={styles.passStudent}>{pass.student_name}</Text>
                  <Text style={styles.passHostel}>{pass.hostel_name}</Text>
                </View>
                <View style={styles.passStatus}>
                  {isPassExpired(pass) ? (
                    <View style={styles.expiredBadge}>
                      <Text style={styles.expiredText}>EXPIRED</Text>
                    </View>
                  ) : (
                    <View style={styles.activeBadge}>
                      <Text style={styles.activeText}>ACTIVE</Text>
                    </View>
                  )}
                </View>
              </View>
              
              <Text style={styles.passPurpose}>{pass.purpose}</Text>
              
              <View style={styles.passDetails}>
                <Text style={styles.passDetail}>
                  <Text style={styles.passDetailLabel}>Out:</Text> {format(new Date(pass.out_date), 'MMM dd')} {pass.out_time}
                </Text>
                <Text style={styles.passDetail}>
                  <Text style={styles.passDetailLabel}>Expected In:</Text> {format(new Date(pass.expected_in_date), 'MMM dd')} {pass.expected_in_time}
                </Text>
              </View>

              <View style={styles.passActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.exitButton]}
                  onPress={() => handleGateEntry(pass.id, 'exit')}>
                  <Text style={styles.exitButtonText}>Record Exit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.entryButton]}
                  onPress={() => handleGateEntry(pass.id, 'entry')}>
                  <Text style={styles.entryButtonText}>Record Entry</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Recent Entries */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Gate Activity</Text>
        {recentEntries.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>No Recent Activity</Text>
            <Text style={styles.emptySubtitle}>
              Gate entry/exit logs will appear here
            </Text>
          </View>
        ) : (
          recentEntries.map((pass) => (
            <View key={pass.id} style={styles.logCard}>
              <View style={styles.logHeader}>
                <Text style={styles.logStudent}>{pass.student_name}</Text>
                <Text style={styles.logTime}>
                  {format(new Date(pass.created_at), 'HH:mm')}
                </Text>
              </View>
              <Text style={styles.logAction}>
                {pass.actual_in_time ? 'Entered' : 'Exited'} Campus
              </Text>
              <Text style={styles.logHostel}>{pass.hostel_name}</Text>
            </View>
          ))
        )}
      </View>

      {/* Quick Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Today's Summary</Text>
        <View style={styles.quickStats}>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatNumber}>{activeGatePasses.length}</Text>
            <Text style={styles.quickStatLabel}>Active Passes</Text>
          </View>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatNumber}>{recentEntries.length}</Text>
            <Text style={styles.quickStatLabel}>Total Entries</Text>
          </View>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatNumber}>
              {activeGatePasses.filter(isPassExpired).length}
            </Text>
            <Text style={styles.quickStatLabel}>Expired Passes</Text>
          </View>
        </View>
      </View>
    </ScrollView>
    </>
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
  emptyState: {
    backgroundColor: '#fff',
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
  passCard: {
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
  expiredCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  passHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  passStudent: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  passHostel: {
    fontSize: 14,
    color: '#666',
  },
  passStatus: {
    alignItems: 'flex-end',
  },
  activeBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  expiredBadge: {
    backgroundColor: '#f44336',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  activeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  expiredText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  passPurpose: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  passDetails: {
    marginBottom: 12,
  },
  passDetail: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  passDetailLabel: {
    fontWeight: '600',
  },
  passActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  exitButton: {
    backgroundColor: '#FF9800',
  },
  entryButton: {
    backgroundColor: '#4CAF50',
  },
  exitButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  entryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  logCard: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  logStudent: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  logTime: {
    fontSize: 12,
    color: '#999',
  },
  logAction: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '500',
    marginBottom: 2,
  },
  logHostel: {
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
});
