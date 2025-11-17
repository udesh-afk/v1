import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Image,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { DashboardStats, GatePass, Notice } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { theme } from '../../theme/theme';
import { getGreeting } from '../../utils/greeting.util';
import { errorHandler } from '../../utils/errorHandler';

export const StudentDashboardScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [_stats, setStats] = useState<DashboardStats | null>(null);
  const [recentGatePass, setRecentGatePass] = useState<GatePass | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [tenantLogoUrl, setTenantLogoUrl] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<any>(null);
  const [kebabMenuVisible, setKebabMenuVisible] = useState(false);
  const [errors, setErrors] = useState<{
    dashboard?: string;
    gatePass?: string;
    notices?: string;
    profile?: string;
  }>({});

  const fetchDashboardData = async () => {
    try {
      setErrors({});
      
      // Fetch all data in parallel, but handle errors individually
      const results = await Promise.allSettled([
        apiService.get<{ data: DashboardStats }>(APP_CONFIG.ENDPOINTS.DASHBOARD),
        apiService.get<{ data: GatePass[] }>(`${APP_CONFIG.ENDPOINTS.GATE_PASSES}?limit=1`),
        apiService.get<{ data: Notice[] }>(`${APP_CONFIG.ENDPOINTS.NOTICES}?limit=3`),
        apiService.get<{ data: any }>(APP_CONFIG.ENDPOINTS.PROFILE),
      ]);

      // Handle dashboard stats
      if (results[0].status === 'fulfilled') {
        setStats(results[0].value.data);
        setErrors(prev => ({ ...prev, dashboard: undefined }));
      } else {
        const errorDetails = errorHandler.handleError(results[0].reason);
        setErrors(prev => ({ ...prev, dashboard: errorDetails.message }));
        setStats(null);
      }

      // Handle gate passes
      if (results[1].status === 'fulfilled') {
        setRecentGatePass(results[1].value.data[0] || null);
        setErrors(prev => ({ ...prev, gatePass: undefined }));
      } else {
        const errorDetails = errorHandler.handleError(results[1].reason);
        setErrors(prev => ({ ...prev, gatePass: errorDetails.message }));
        setRecentGatePass(null);
      }

      // Handle notices
      if (results[2].status === 'fulfilled') {
        setNotices(results[2].value.data || []);
        setErrors(prev => ({ ...prev, notices: undefined }));
      } else {
        const errorDetails = errorHandler.handleError(results[2].reason);
        setErrors(prev => ({ ...prev, notices: errorDetails.message }));
        setNotices([]);
      }

      // Handle profile
      if (results[3].status === 'fulfilled') {
        if (results[3].value.data?.tenant_logo_url) {
          setTenantLogoUrl(results[3].value.data.tenant_logo_url);
        }
        // Store full profile data for use in welcome card
        setProfileData(results[3].value.data);
        setErrors(prev => ({ ...prev, profile: undefined }));
      } else {
        const errorDetails = errorHandler.handleError(results[3].reason);
        setErrors(prev => ({ ...prev, profile: errorDetails.message }));
      }
    } catch (error) {
      const errorDetails = errorHandler.handleError(error);
      console.error('Dashboard fetch error:', errorDetails.message);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchDashboardData();
  }, []);

  // Memoize greeting to avoid recalculation
  const greeting = useMemo(() => getGreeting(), []);

  // Memoize user name
  const userName = useMemo(() => user?.name || 'Student', [user?.name]);

  // Memoize status color function
  const getStatusColor = useCallback((status: string) => {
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
  }, []);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <View style={styles.logoContainer}>
              <Image 
                source={require('../../assets/map-logo.png')} 
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>
            <View style={styles.headerTitleContainer}>
              <Text style={styles.headerTitle}>MAP - HMS</Text>
              <Text style={styles.headerSubtitle}>Student Portal</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity 
              style={styles.menuButton}
              onPress={() => setKebabMenuVisible(true)}>
              <Ionicons name="ellipsis-vertical" size={24} color={theme.colors.black} />
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationText}>3</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Welcome Card with Student Info */}
      <View style={styles.welcomeCard}>
        <Text style={styles.welcomeTitle}>Welcome Back!</Text>
        <View style={styles.studentInfoRow}>
          <Text style={styles.studentInfoLabel}>Name:</Text>
          <Text style={styles.studentInfoValue}>{userName}</Text>
        </View>
        {(profileData?.room_number || user?.room_number || profileData?.hostel_name || user?.hostel_name) && (
          <View style={styles.studentInfoRow}>
            <Text style={styles.studentInfoLabel}>Room:</Text>
            <Text style={styles.studentInfoValue}>
              {profileData?.room_number || user?.room_number || profileData?.hostel_name || user?.hostel_name || 'N/A'}
            </Text>
          </View>
        )}
        <View style={styles.studentInfoRow}>
          <Text style={styles.studentInfoLabel}>Roll Number:</Text>
          <Text style={styles.studentInfoValue}>
            {profileData?.roll_number || (user as any)?.roll_number || 'N/A'}
          </Text>
        </View>
        <View style={styles.studentInfoRow}>
          <Text style={styles.studentInfoLabel}>Unique Student ID Number:</Text>
          <Text style={styles.studentInfoValue}>
            {profileData?.student_uid || user?.student_uid || 'N/A'}
          </Text>
        </View>
      </View>

      {/* Kebab Menu */}
      <Modal
        visible={kebabMenuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setKebabMenuVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setKebabMenuVisible(false)}>
          <View style={styles.menuOverlay}>
            <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
              <View style={styles.menuContainer}>
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    setKebabMenuVisible(false);
                    navigation.navigate('Profile');
                  }}>
                  <View style={styles.menuIconContainer}>
                    <Ionicons name="person-outline" size={24} color={theme.colors.text} />
                  </View>
                  <View style={styles.menuTextContainer}>
                    <Text style={styles.menuItemText}>Profile</Text>
                    <Text style={styles.menuItemSubtext}>Manage your account</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    setKebabMenuVisible(false);
                    // Navigate to notifications
                  }}>
                  <View style={styles.menuIconContainer}>
                    <Ionicons name="notifications-outline" size={24} color={theme.colors.text} />
                    <View style={styles.menuNotificationBadge}>
                      <Text style={styles.menuNotificationText}>3</Text>
                    </View>
                  </View>
                  <View style={styles.menuTextContainer}>
                    <Text style={styles.menuItemText}>Notifications</Text>
                    <Text style={styles.menuItemSubtext}>Updates and alerts</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    setKebabMenuVisible(false);
                    navigation.navigate('Attendance');
                  }}>
                  <View style={styles.menuIconContainer}>
                    <Ionicons name="calendar-outline" size={24} color={theme.colors.text} />
                  </View>
                  <View style={styles.menuTextContainer}>
                    <Text style={styles.menuItemText}>Attendance</Text>
                    <Text style={styles.menuItemSubtext}>View your record</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    setKebabMenuVisible(false);
                    navigation.navigate('Notices');
                  }}>
                  <View style={styles.menuIconContainer}>
                    <Ionicons name="megaphone-outline" size={24} color={theme.colors.text} />
                  </View>
                  <View style={styles.menuTextContainer}>
                    <Text style={styles.menuItemText}>Announcements</Text>
                    <Text style={styles.menuItemSubtext}>Important updates</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Services Grid */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Submit New Request</Text>
        <View style={styles.servicesGrid}>
          {/* Row 1: Repair & Maintenance, Housekeeping */}
          {/* 1. Repair & Maintenance */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('Tickets', { category: 'repair_maintenance' })}
            accessibilityRole="button"
            accessibilityLabel="Repair and Maintenance - Create repair and maintenance tickets"
            accessibilityHint="Double tap to open repair tickets">
            <View style={styles.serviceIcon}>
              <Ionicons
                name="construct-outline"
                size={28}
                color="#000000"
                accessibilityRole="image"
              />
            </View>
            <Text style={styles.serviceLabel}>Repair & Maintenance</Text>
          </TouchableOpacity>

          {/* 2. Housekeeping */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('Tickets', { category: 'housekeeping' })}
            accessibilityRole="button"
            accessibilityLabel="Housekeeping - Create housekeeping service tickets"
            accessibilityHint="Double tap to open housekeeping tickets">
            <View style={styles.serviceIcon}>
              <Ionicons
                name="trash-outline"
                size={28}
                color="#000000"
                accessibilityRole="image"
              />
            </View>
            <Text style={styles.serviceLabel}>Housekeeping</Text>
          </TouchableOpacity>

          {/* Row 2: Out-pass, Leave */}
          {/* 3. Out-pass */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('GatePass')}
            accessibilityRole="button"
            accessibilityLabel="Out-pass - Create and manage gate pass requests"
            accessibilityHint="Double tap to open gate pass screen">
            <View style={styles.serviceIcon}>
              <Ionicons
                name="exit-outline"
                size={28}
                color="#000000"
                accessibilityRole="image"
              />
            </View>
            <Text style={styles.serviceLabel}>Out-pass</Text>
          </TouchableOpacity>

          {/* 4. Leave */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('LeavePreview')}
            accessibilityRole="button"
            accessibilityLabel="Leave - View and create leave requests"
            accessibilityHint="Double tap to open leave requests">
            <View style={styles.serviceIcon}>
              <Ionicons
                name="calendar-outline"
                size={28}
                color="#000000"
                accessibilityRole="image"
              />
            </View>
            <Text style={styles.serviceLabel}>Leave</Text>
          </TouchableOpacity>

          {/* Row 3: Sick Leave, Room Change */}
          {/* 5. Sick Leave */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('SickLeavePreview')}
            accessibilityRole="button"
            accessibilityLabel="Sick Leave - View and create sick leave requests"
            accessibilityHint="Double tap to open sick leave requests">
            <View style={styles.serviceIcon}>
              <Ionicons
                name="heart-outline"
                size={28}
                color="#000000"
                accessibilityRole="image"
              />
            </View>
            <Text style={styles.serviceLabel}>Sick Leave</Text>
          </TouchableOpacity>

          {/* 6. Room Change */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('RoomChangePreview')}
            accessibilityRole="button"
            accessibilityLabel="Room Change - View and create room change requests"
            accessibilityHint="Double tap to open room change requests">
            <View style={styles.serviceIcon}>
              <Ionicons
                name="home-outline"
                size={28}
                color="#000000"
                accessibilityRole="image"
              />
            </View>
            <Text style={styles.serviceLabel}>Room Change</Text>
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
    backgroundColor: theme.colors.primary, // Bright yellow header
    padding: theme.spacing.lg,
    paddingTop: theme.spacing.xl * 2,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logoContainer: {
    width: 50,
    height: 50,
    borderRadius: 25, // Make it circular
    overflow: 'hidden', // Ensure circular clipping
    marginRight: theme.spacing.md,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 5,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  headerTitleContainer: {
    flexDirection: 'column',
    marginLeft: -10,
  },
  headerTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.black, // Black text on yellow
  },
  headerSubtitle: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: theme.colors.black, // Black text on yellow
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuButton: {
    position: 'relative',
  },
  notificationBadge: {
    backgroundColor: theme.colors.error,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    position: 'absolute',
    top: -8,
    right: -8,
    zIndex: 1,
  },
  notificationText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
  },
  welcomeCard: {
    backgroundColor: theme.colors.white,
    margin: theme.spacing.md,
    marginTop: theme.spacing.lg,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.small,
  },
  welcomeTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.black,
    marginBottom: theme.spacing.md,
  },
  studentInfoRow: {
    flexDirection: 'row',
    marginBottom: theme.spacing.sm,
  },
  studentInfoLabel: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeight.medium,
    marginRight: theme.spacing.sm,
  },
  studentInfoValue: {
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    fontWeight: theme.fontWeight.semibold,
    flex: 1,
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
    backgroundColor: 'rgba(255, 215, 0, 0.15)', // Light yellow circular background for icons
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.full, // Circular background
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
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
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  menuContainer: {
    backgroundColor: theme.colors.white,
    borderTopLeftRadius: theme.borderRadius.lg,
    borderTopRightRadius: theme.borderRadius.lg,
    paddingBottom: theme.spacing.lg,
    paddingTop: theme.spacing.md,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
    position: 'relative',
  },
  menuNotificationBadge: {
    backgroundColor: theme.colors.error,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    position: 'absolute',
    top: -4,
    right: -4,
    zIndex: 1,
  },
  menuNotificationText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuItemText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs / 2,
  },
  menuItemSubtext: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
});

