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

export const SportsManagerDashboard = ({ navigation }: any) => {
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
          <Text style={styles.userRole}>Sports Manager</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sports Facility Management</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('FacilityBooking')}>
            <Text style={styles.actionIcon}>🏟️</Text>
            <Text style={styles.actionText}>Facility</Text>
            <Text style={styles.actionSubtext}>Booking</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('EquipmentManagement')}>
            <Text style={styles.actionIcon}>⚽</Text>
            <Text style={styles.actionText}>Equipment</Text>
            <Text style={styles.actionSubtext}>Management</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('EventManagement')}>
            <Text style={styles.actionIcon}>🏆</Text>
            <Text style={styles.actionText}>Event</Text>
            <Text style={styles.actionSubtext}>Management</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('TeamManagement')}>
            <Text style={styles.actionIcon}>👥</Text>
            <Text style={styles.actionText}>Team</Text>
            <Text style={styles.actionSubtext}>Management</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('MaintenanceSchedule')}>
            <Text style={styles.actionIcon}>🔧</Text>
            <Text style={styles.actionText}>Maintenance</Text>
            <Text style={styles.actionSubtext}>Schedule</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Reports')}>
            <Text style={styles.actionIcon}>📊</Text>
            <Text style={styles.actionText}>Reports</Text>
            <Text style={styles.actionSubtext}>Analytics</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Statistics */}
      {stats && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sports Facility Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Active Bookings"
              value="15"
              icon="📅"
              color="#2196F3"
            />
            <StatCard
              title="Available Courts"
              value="8"
              icon="🏟️"
              color="#4CAF50"
            />
            <StatCard
              title="Equipment Issues"
              value="3"
              icon="⚠️"
              color="#FF9800"
            />
            <StatCard
              title="Upcoming Events"
              value="5"
              icon="🏆"
              color="#9C27B0"
            />
          </View>
        </View>
      )}

      {/* Recent Bookings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Facility Bookings</Text>
        <View style={styles.bookingCard}>
          <View style={styles.bookingHeader}>
            <Text style={styles.bookingFacility}>Basketball Court #1</Text>
            <View style={styles.bookingStatusBadge}>
              <Text style={styles.bookingStatusText}>ACTIVE</Text>
            </View>
          </View>
          <Text style={styles.bookingStudent}>John Doe - Computer Science</Text>
          <Text style={styles.bookingDetails}>
            Time: 2:00 PM - 4:00 PM • Date: {format(new Date(), 'MMM dd')}
          </Text>
          <Text style={styles.bookingPurpose}>Practice Session</Text>
        </View>

        <View style={styles.bookingCard}>
          <View style={styles.bookingHeader}>
            <Text style={styles.bookingFacility}>Football Ground</Text>
            <View style={[styles.bookingStatusBadge, { backgroundColor: '#FF9800' }]}>
              <Text style={styles.bookingStatusText}>PENDING</Text>
            </View>
          </View>
          <Text style={styles.bookingStudent}>Sports Club - Team Practice</Text>
          <Text style={styles.bookingDetails}>
            Time: 6:00 PM - 8:00 PM • Date: {format(new Date(), 'MMM dd')}
          </Text>
          <Text style={styles.bookingPurpose}>Team Practice Session</Text>
        </View>
      </View>

      {/* Facility Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Facility Status</Text>
        <View style={styles.facilityCard}>
          <View style={styles.facilityHeader}>
            <Text style={styles.facilityName}>Basketball Court #1</Text>
            <View style={styles.facilityStatusBadge}>
              <Text style={styles.facilityStatusText}>OCCUPIED</Text>
            </View>
          </View>
          <Text style={styles.facilityDetails}>Booked by John Doe • 2:00 PM - 4:00 PM</Text>
          <View style={styles.facilityProgress}>
            <View style={[styles.facilityProgressFill, { width: '60%' }]} />
          </View>
        </View>

        <View style={styles.facilityCard}>
          <View style={styles.facilityHeader}>
            <Text style={styles.facilityName}>Basketball Court #2</Text>
            <View style={[styles.facilityStatusBadge, { backgroundColor: '#4CAF50' }]}>
              <Text style={styles.facilityStatusText}>AVAILABLE</Text>
            </View>
          </View>
          <Text style={styles.facilityDetails}>Ready for booking</Text>
        </View>

        <View style={styles.facilityCard}>
          <View style={styles.facilityHeader}>
            <Text style={styles.facilityName}>Tennis Court</Text>
            <View style={[styles.facilityStatusBadge, { backgroundColor: '#f44336' }]}>
              <Text style={styles.facilityStatusText}>MAINTENANCE</Text>
            </View>
          </View>
          <Text style={styles.facilityDetails}>Under maintenance • Expected ready: Tomorrow</Text>
        </View>
      </View>

      {/* Upcoming Events */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upcoming Sports Events</Text>
        <View style={styles.eventCard}>
          <View style={styles.eventHeader}>
            <Text style={styles.eventName}>Inter-College Basketball Tournament</Text>
            <Text style={styles.eventDate}>Oct 20, 2025</Text>
          </View>
          <Text style={styles.eventDetails}>
            Venue: Basketball Court #1 & #2 • Time: 9:00 AM - 6:00 PM
          </Text>
          <Text style={styles.eventParticipants}>Participants: 8 Teams (32 Players)</Text>
        </View>

        <View style={styles.eventCard}>
          <View style={styles.eventHeader}>
            <Text style={styles.eventName}>Football Championship Final</Text>
            <Text style={styles.eventDate}>Oct 25, 2025</Text>
          </View>
          <Text style={styles.eventDetails}>
            Venue: Football Ground • Time: 4:00 PM - 6:00 PM
          </Text>
          <Text style={styles.eventParticipants}>Participants: 2 Teams (22 Players)</Text>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Monthly Summary</Text>
        <View style={styles.quickStats}>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatNumber}>245</Text>
            <Text style={styles.quickStatLabel}>Total Bookings</Text>
          </View>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatNumber}>12</Text>
            <Text style={styles.quickStatLabel}>Events Hosted</Text>
          </View>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatNumber}>98%</Text>
            <Text style={styles.quickStatLabel}>Facility Utilization</Text>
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
  bookingCard: {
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
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  bookingFacility: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  bookingStatusBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bookingStatusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  bookingStudent: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  bookingDetails: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  bookingPurpose: {
    fontSize: 12,
    color: '#999',
  },
  facilityCard: {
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
  facilityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  facilityName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  facilityStatusBadge: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  facilityStatusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  facilityDetails: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  facilityProgress: {
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
  },
  facilityProgressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  eventCard: {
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
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  eventName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  eventDate: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  eventDetails: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  eventParticipants: {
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
});
