import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Image,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { DashboardStats, GatePass, Notice } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { theme } from '../../theme/theme';
import { getGreeting } from '../../utils/greeting.util';

export const StudentDashboardScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [_stats, setStats] = useState<DashboardStats | null>(null);
  const [recentGatePass, setRecentGatePass] = useState<GatePass | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [tenantLogoUrl, setTenantLogoUrl] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      const [dashboardData, gatePasses, noticesData, profileData] = await Promise.all([
        apiService.get<{ data: DashboardStats }>(APP_CONFIG.ENDPOINTS.DASHBOARD).catch(() => ({ data: null })),
        apiService.get<{ data: GatePass[] }>(`${APP_CONFIG.ENDPOINTS.GATE_PASSES}?limit=1`).catch(() => ({ data: [] })),
        apiService.get<{ data: Notice[] }>(`${APP_CONFIG.ENDPOINTS.NOTICES}?limit=3`).catch(() => ({ data: [] })),
        apiService.get<{ data: any }>(APP_CONFIG.ENDPOINTS.PROFILE).catch(() => ({ data: null })),
      ]);

      setStats(dashboardData.data);
      setRecentGatePass(gatePasses.data[0] || null);
      setNotices(noticesData.data);
      
      // Extract tenant logo URL from profile
      if (profileData.data?.tenant_logo_url) {
        setTenantLogoUrl(profileData.data.tenant_logo_url);
      }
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
        {/* Logo Row - MAP Logo + Tenant Logo */}
        <View style={styles.logoRow}>
          <Image
            source={require('../../assets/map-logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
          {tenantLogoUrl && (
            <Image
              source={{ uri: tenantLogoUrl }}
              style={styles.logoImage}
              resizeMode="contain"
            />
          )}
        </View>
        
        {/* Greeting */}
        <View style={styles.greetingContainer}>
          <Text style={styles.greeting}>
            {getGreeting()}, {user?.name || 'Student'}
          </Text>
        </View>
      </View>

      {/* Additional Services */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Additional Services</Text>
        <View style={styles.servicesGrid}>
          {/* 1. Gate Pass */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('GatePass')}>
            <Ionicons
              name="log-out-outline"
              size={28}
              color={theme.colors.primary}
              style={styles.serviceIcon}
            />
            <Text style={styles.serviceLabel}>Gate Pass</Text>
          </TouchableOpacity>

          {/* 2. House Keeping */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('Tickets', { category: 'housekeeping' })}>
            <Ionicons
              name="home-outline"
              size={28}
              color={theme.colors.primary}
              style={styles.serviceIcon}
            />
            <Text style={styles.serviceLabel}>House Keeping</Text>
          </TouchableOpacity>

          {/* 3. Repair and Maintenance */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('Tickets', { category: 'repair_maintenance' })}>
            <Ionicons
              name="construct-outline"
              size={28}
              color={theme.colors.primary}
              style={styles.serviceIcon}
            />
            <Text style={styles.serviceLabel}>Repair and Maintenance</Text>
          </TouchableOpacity>

          {/* 4. Laundry */}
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

          {/* 5. Sports */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('SportsBooking')}>
            <Ionicons
              name="football-outline"
              size={28}
              color={theme.colors.primary}
              style={styles.serviceIcon}
            />
            <Text style={styles.serviceLabel}>Sports</Text>
          </TouchableOpacity>

          {/* 6. Sick Leave Token */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('SickLeavePreview')}>
            <Ionicons
              name="medical-outline"
              size={28}
              color={theme.colors.primary}
              style={styles.serviceIcon}
            />
            <Text style={styles.serviceLabel}>Sick Leave Token</Text>
          </TouchableOpacity>

          {/* 7. Leaves */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('LeavePreview')}>
            <Ionicons
              name="calendar-outline"
              size={28}
              color={theme.colors.primary}
              style={styles.serviceIcon}
            />
            <Text style={styles.serviceLabel}>Leaves</Text>
          </TouchableOpacity>

          {/* 8. Guest Entry */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('GuestEntryPreview')}>
            <Ionicons
              name="people-outline"
              size={28}
              color={theme.colors.primary}
              style={styles.serviceIcon}
            />
            <Text style={styles.serviceLabel}>Guest Entry</Text>
          </TouchableOpacity>

          {/* 9. Room Change */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('RoomChangePreview')}>
            <Ionicons
              name="swap-horizontal-outline"
              size={28}
              color={theme.colors.primary}
              style={styles.serviceIcon}
            />
            <Text style={styles.serviceLabel}>Room Change</Text>
          </TouchableOpacity>

          {/* 10. Payment */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('PaymentStatus')}>
            <Ionicons
              name="wallet-outline"
              size={28}
              color={theme.colors.primary}
              style={styles.serviceIcon}
            />
            <Text style={styles.serviceLabel}>Payment</Text>
          </TouchableOpacity>

          {/* 11. Feedback */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('Feedback')}>
            <Ionicons
              name="chatbubble-outline"
              size={28}
              color={theme.colors.primary}
              style={styles.serviceIcon}
            />
            <Text style={styles.serviceLabel}>Feedback</Text>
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
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  logoImage: {
    width: 60,
    height: 60,
  },
  greetingContainer: {
    marginTop: theme.spacing.xs,
  },
  greeting: {
    color: theme.colors.text,
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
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

