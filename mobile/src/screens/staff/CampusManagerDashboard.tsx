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
import { DashboardStats, GatePass, Complaint, Notice } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { format } from 'date-fns';

export const CampusManagerDashboard = ({ navigation }: any) => {
  const { user, logout } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [pendingApprovals, setPendingApprovals] = useState<GatePass[]>([]);
  const [recentComplaints, setRecentComplaints] = useState<Complaint[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [dashboardData, approvalsData, complaintsData, noticesData] = await Promise.all([
        apiService.get<{ data: DashboardStats }>(APP_CONFIG.ENDPOINTS.DASHBOARD),
        apiService.get<{ data: GatePass[] }>('/gate-passes/pending'),
        apiService.get<{ data: Complaint[] }>('/complaints?limit=5'),
        apiService.get<{ data: Notice[] }>(APP_CONFIG.ENDPOINTS.NOTICES + '?limit=3'),
      ]);

      setStats(dashboardData.data);
      setPendingApprovals(approvalsData.data);
      setRecentComplaints(complaintsData.data);
      setNotices(noticesData.data);
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      // Mock data for demo
      setStats({
        total_students: 150,
        present_today: 142,
        absent_today: 8,
        active_gate_passes: 12,
        pending_complaints: 5,
        pending_approvals: 3,
      });
      setPendingApprovals([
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
          status: 'pending',
          created_at: '2025-10-15T10:30:00Z',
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

  const handleApproval = async (passId: number, action: 'approve' | 'reject') => {
    try {
      await apiService.put(`/gate-passes/${passId}/${action}`);
      Alert.alert('Success', `Gate pass ${action}d successfully`);
      fetchDashboardData();
    } catch (error) {
      Alert.alert('Error', `Failed to ${action} gate pass`);
    }
  };

  const StatCard = ({ title, value, icon, color = '#4CAF50' }: any) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statHeader}>
        <Text style={styles.statIcon}>{icon}</Text>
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
          <Text style={styles.userRole}>Campus Manager</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('GatePassApproval')}>
            <Text style={styles.actionIcon}>🚪</Text>
            <Text style={styles.actionText}>Gate Pass</Text>
            <Text style={styles.actionSubtext}>Approvals</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('StudentManagement')}>
            <Text style={styles.actionIcon}>👥</Text>
            <Text style={styles.actionText}>Students</Text>
            <Text style={styles.actionSubtext}>Management</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('ComplaintManagement')}>
            <Text style={styles.actionIcon}>📝</Text>
            <Text style={styles.actionText}>Complaints</Text>
            <Text style={styles.actionSubtext}>Management</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Reports')}>
            <Text style={styles.actionIcon}>📊</Text>
            <Text style={styles.actionText}>Reports</Text>
            <Text style={styles.actionSubtext}>Analytics</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('NoticeManagement')}>
            <Text style={styles.actionIcon}>📢</Text>
            <Text style={styles.actionText}>Notices</Text>
            <Text style={styles.actionSubtext}>Management</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Profile')}>
            <Text style={styles.actionIcon}>👤</Text>
            <Text style={styles.actionText}>Profile</Text>
            <Text style={styles.actionSubtext}>Settings</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Statistics */}
      {stats && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Total Students"
              value={stats.total_students || 0}
              icon="👥"
              color="#2196F3"
            />
            <StatCard
              title="Present Today"
              value={stats.present_today || 0}
              icon="✅"
              color="#4CAF50"
            />
            <StatCard
              title="Absent Today"
              value={stats.absent_today || 0}
              icon="❌"
              color="#f44336"
            />
            <StatCard
              title="Active Gate Passes"
              value={stats.active_gate_passes || 0}
              icon="🚪"
              color="#FF9800"
            />
          </View>
        </View>
      )}

      {/* Pending Approvals */}
      {pendingApprovals.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pending Approvals</Text>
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
                    styles.priorityBadge,
                    {
                      backgroundColor:
                        complaint.priority === 'high'
                          ? '#f44336'
                          : complaint.priority === 'medium'
                          ? '#FF9800'
                          : '#4CAF50',
                    },
                  ]}>
                  <Text style={styles.priorityText}>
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
            </View>
          ))}
        </View>
      )}

      {/* Notices */}
      {notices.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Notices</Text>
          {notices.map((notice) => (
            <View key={notice.id} style={styles.noticeCard}>
              <Text style={styles.noticeTitle}>{notice.title}</Text>
              <Text style={styles.noticeDescription} numberOfLines={2}>
                {notice.description}
              </Text>
              <Text style={styles.noticeDate}>
                {format(new Date(notice.created_at), 'MMM dd, yyyy')}
              </Text>
            </View>
          ))}
        </View>
      )}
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
  actionIcon: {
    fontSize: 32,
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
  approvalCard: {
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
  approvalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  approvalStudent: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  approvalHostel: {
    fontSize: 14,
    color: '#666',
  },
  approvalTime: {
    fontSize: 12,
    color: '#999',
  },
  approvalPurpose: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  approvalDetails: {
    fontSize: 12,
    color: '#666',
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
    backgroundColor: '#f44336',
  },
  approveButton: {
    backgroundColor: '#4CAF50',
  },
  rejectButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  approveButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  viewAllButton: {
    alignItems: 'center',
    padding: 12,
  },
  viewAllText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '600',
  },
  complaintCard: {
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
  complaintHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  complaintCategory: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  complaintDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  complaintStudent: {
    fontSize: 12,
    color: '#999',
  },
  noticeCard: {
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
  noticeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  noticeDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  noticeDate: {
    fontSize: 12,
    color: '#999',
  },
});
