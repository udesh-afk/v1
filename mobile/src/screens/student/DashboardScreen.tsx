import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { DashboardStats, GatePass, Notice } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { theme } from '../../theme/theme';

export const StudentDashboardScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [_stats, setStats] = useState<DashboardStats | null>(null);
  const [recentGatePass, setRecentGatePass] = useState<GatePass | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const [dashboardData, gatePasses, noticesData] = await Promise.all([
        apiService.get<{ data: DashboardStats }>(APP_CONFIG.ENDPOINTS.DASHBOARD),
        apiService.get<{ data: GatePass[] }>(`${APP_CONFIG.ENDPOINTS.GATE_PASSES}?limit=1`),
        apiService.get<{ data: Notice[] }>(`${APP_CONFIG.ENDPOINTS.NOTICES}?limit=3`),
      ]);

      setStats(dashboardData.data);
      setRecentGatePass(gatePasses.data[0] || null);
      setNotices(noticesData.data);
    } catch (error) {
      console.error('Dashboard fetch error:', error);
    } finally {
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
      case 'active':
        return theme.colors.success;
      case 'pending':
        return theme.colors.warning;
      case 'rejected':
        return theme.colors.error;
      default:
        return theme.colors.textMuted;
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.name || 'Student'}</Text>
        </View>
      </View>

      {/* Additional Services */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Additional Services</Text>
        <View style={styles.servicesGrid}>
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('Complaints')}>
            <Ionicons
              name="chatbox-ellipses-outline"
              size={28}
              color={theme.colors.primary}
              style={styles.serviceIcon}
            />
            <Text style={styles.serviceLabel}>Complaints</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('Tickets')}>
            <Ionicons
              name="help-buoy-outline"
              size={28}
              color={theme.colors.primary}
              style={styles.serviceIcon}
            />
            <Text style={styles.serviceLabel}>Tickets</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('PaymentStatus')}>
            <Ionicons
              name="card-outline"
              size={28}
              color={theme.colors.primary}
              style={styles.serviceIcon}
            />
            <Text style={styles.serviceLabel}>Payment</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('SportsBooking')}>
            <Ionicons
              name="barbell-outline"
              size={28}
              color={theme.colors.primary}
              style={styles.serviceIcon}
            />
            <Text style={styles.serviceLabel}>Sports</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('LaundryRequest')}>
            <Ionicons
              name="shirt-outline"
              size={28}
              color={theme.colors.primary}
              style={styles.serviceIcon}
            />
            <Text style={styles.serviceLabel}>Laundry</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent Gate Pass */}
      {recentGatePass && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Gate Pass</Text>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{recentGatePass.purpose}</Text>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(recentGatePass.status) },
                ]}>
                <Text style={styles.statusText}>
                  {recentGatePass.status.toUpperCase()}
                </Text>
              </View>
            </View>
            <Text style={styles.cardDetail}>
              Out: {recentGatePass.out_date} {recentGatePass.out_time}
            </Text>
            <Text style={styles.cardDetail}>
              Expected In: {recentGatePass.expected_in_date}{' '}
              {recentGatePass.expected_in_time}
            </Text>
          </View>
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
                {new Date(notice.created_at).toLocaleDateString()}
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
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  greeting: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.md,
    marginBottom: theme.spacing.xs,
  },
  userName: {
    color: theme.colors.text,
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
  },
  section: {
    padding: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  serviceCard: {
    backgroundColor: theme.colors.card,
    width: '48%',
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.small,
  },
  serviceIcon: {
    fontSize: 36,
    marginBottom: theme.spacing.sm,
  },
  serviceLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    textAlign: 'center',
  },
  card: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.small,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  cardTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.xl,
  },
  statusText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
  },
  cardDetail: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  noticeCard: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.small,
  },
  noticeTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  noticeDescription: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  noticeDate: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textMuted,
  },
});

