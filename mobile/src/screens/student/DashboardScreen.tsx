import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Image,
  StatusBar,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { DashboardStats, GatePass, Notice } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { theme } from '../../theme/theme';
import { getGreeting } from '../../utils/greeting.util';
import { errorHandler } from '../../utils/errorHandler';
import { wp, hp, rf } from '../../utils/responsive.util';
import { ProfileIcon } from '../../components/ProfileIcon';
import { LaundryIcon } from '../../components/LaundryIcon';
import { LeaveIcon } from '../../components/LeaveIcon';
import { OutpassIcon } from '../../components/OutpassIcon';

export const StudentDashboardScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuthStore();
  const [_stats, setStats] = useState<DashboardStats | null>(null);
  const [recentGatePass, setRecentGatePass] = useState<GatePass | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [tenantLogoUrl, setTenantLogoUrl] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<any>(null);
  const [errors, setErrors] = useState<{
    dashboard?: string;
    gatePass?: string;
    notices?: string;
    profile?: string;
  }>({});
  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [apiStatusMessage, setApiStatusMessage] = useState<string>('Checking API...');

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

  // Check API status
  const checkApiStatus = async () => {
    setApiStatus('checking');
    setApiStatusMessage('Checking API connectivity...');
    try {
      // Quick test: Get tenant list from central API
      const response = await fetch(`${APP_CONFIG.CENTRAL_API_URL}/tenants`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        const tenantCount = data.data?.tenants?.length || data.tenants?.length || 0;
        setApiStatus('online');
        setApiStatusMessage(`✅ API Online - ${tenantCount} tenants available`);
      } else {
        setApiStatus('offline');
        setApiStatusMessage(`⚠️ API Response: ${response.status}`);
      }
    } catch (error: any) {
      setApiStatus('offline');
      setApiStatusMessage(`❌ API Offline - ${error.message}`);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    checkApiStatus();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchDashboardData();
    checkApiStatus();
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

  // Handle logout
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

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.primary} translucent={false} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingTop: 0 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {/* Header */}
        <View style={[styles.header, { paddingTop: Math.max(insets.top, hp(20)) + hp(theme.spacing.lg) }]}>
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
              <Text style={styles.headerTitle}>BMS Hostel</Text>
              <Text style={styles.headerSubtitle}>Student Portal</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity 
              style={styles.bellButton}
              onPress={() => navigation.navigate('ConnBox')}
              accessibilityRole="button"
              accessibilityLabel="Conn-Box"
              accessibilityHint="Double tap to view announcements and notices">
              <Ionicons name="notifications-outline" size={wp(24)} color={theme.colors.black} />
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationText}>3</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.logoutButton}
              onPress={handleLogout}
              accessibilityRole="button"
              accessibilityLabel="Logout"
              accessibilityHint="Double tap to logout">
              <Ionicons name="log-out-outline" size={wp(24)} color={theme.colors.black} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Live API Status Banner */}
      <TouchableOpacity
        style={[
          styles.apiStatusBanner,
          apiStatus === 'online' && styles.apiStatusBannerOnline,
          apiStatus === 'offline' && styles.apiStatusBannerOffline,
          apiStatus === 'checking' && styles.apiStatusBannerChecking,
        ]}
        onPress={() => {
          checkApiStatus();
          navigation.navigate('APITest', { autoRun: false });
        }}
        accessibilityRole="button"
        accessibilityLabel="API Status - Tap to test APIs">
        <View style={styles.apiStatusContent}>
          <Ionicons
            name={
              apiStatus === 'online'
                ? 'checkmark-circle'
                : apiStatus === 'offline'
                ? 'close-circle'
                : 'time-outline'
            }
            size={wp(24)}
            color={theme.colors.black}
          />
          <Text style={styles.apiStatusText}>{apiStatusMessage}</Text>
          <Ionicons name="chevron-forward" size={wp(20)} color={theme.colors.black} />
        </View>
      </TouchableOpacity>

      {/* Greeting Card */}
      <View style={styles.greetingCard}>
        <Text style={styles.greetingText}>{getGreeting()}</Text>
        <Text style={styles.studentName}>{userName}</Text>
        <View style={styles.studentInfoRow}>
          <Text style={styles.studentInfoLabel}>Student ID:</Text>
          <Text style={styles.studentInfoValue}>
            {profileData?.student_uid || user?.student_uid || 'N/A'}
          </Text>
        </View>
        <View style={styles.studentInfoRow}>
          <Text style={styles.studentInfoLabel}>Room:</Text>
          <Text style={styles.studentInfoValue}>
            {profileData?.room_number || (user as any)?.room_number || profileData?.hostel_name || user?.hostel_name || 'N/A'}
          </Text>
        </View>
      </View>

      {/* Services Grid */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Submit New Request</Text>
        <View style={styles.servicesGrid}>
          {/* Row 1: Profile, Requests */}
          {/* 1. Profile */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('Profile')}
            accessibilityRole="button"
            accessibilityLabel="Profile - View and manage your profile"
            accessibilityHint="Double tap to open profile">
            <View style={styles.serviceIcon}>
              <ProfileIcon size={wp(32)} />
            </View>
            <Text style={styles.serviceLabel}>Profile</Text>
          </TouchableOpacity>

          {/* 2. Requests */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('Tickets')}
            accessibilityRole="button"
            accessibilityLabel="Requests - Create and manage requests"
            accessibilityHint="Double tap to open requests">
            <View style={styles.serviceIcon}>
              <Ionicons
                name="ticket-outline"
                size={wp(32)}
                color="#000000"
                accessibilityRole="image"
              />
            </View>
            <Text style={styles.serviceLabel}>Requests</Text>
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
              <OutpassIcon size={wp(32)} />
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
              <LeaveIcon size={wp(32)} />
            </View>
            <Text style={styles.serviceLabel}>Leave</Text>
          </TouchableOpacity>

          {/* Row 3: Laundry */}
          {/* 5. Laundry */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('LaundryRequest')}
            accessibilityRole="button"
            accessibilityLabel="Laundry - Request laundry service"
            accessibilityHint="Double tap to open laundry service">
            <View style={styles.serviceIcon}>
              <LaundryIcon size={wp(32)} />
            </View>
            <Text style={styles.serviceLabel}>Laundry</Text>
          </TouchableOpacity>

          {/* 7. Conn-Box */}
          <TouchableOpacity
            style={styles.serviceCard}
            onPress={() => navigation.navigate('ConnBox')}
            accessibilityRole="button"
            accessibilityLabel="Conn-Box - Communication box"
            accessibilityHint="Double tap to open conn-box">
            <View style={styles.serviceIcon}>
              <Ionicons
                name="mailbox-outline"
                size={wp(32)}
                color="#000000"
                accessibilityRole="image"
              />
            </View>
            <Text style={styles.serviceLabel}>Conn-Box</Text>
          </TouchableOpacity>

          {/* 8. API Test (Development) */}
          {__DEV__ && (
            <TouchableOpacity
              style={styles.serviceCard}
              onPress={() => navigation.navigate('APITest')}
              accessibilityRole="button"
              accessibilityLabel="API Test - Test API endpoints"
              accessibilityHint="Double tap to open API test screen">
              <View style={styles.serviceIcon}>
                <Ionicons
                  name="bug-outline"
                  size={wp(32)}
                  color="#000000"
                  accessibilityRole="image"
                />
              </View>
              <Text style={styles.serviceLabel}>API Test</Text>
            </TouchableOpacity>
          )}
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
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.primary, // Bright yellow header
    padding: wp(theme.spacing.lg),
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
    width: wp(50),
    height: wp(50),
    borderRadius: wp(25), // Make it circular
    overflow: 'hidden', // Ensure circular clipping
    marginRight: wp(theme.spacing.md),
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    padding: wp(5),
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  headerTitleContainer: {
    flexDirection: 'column',
    marginLeft: wp(-10),
  },
  headerTitle: {
    fontSize: rf(theme.fontSize.xxl),
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.black, // Black text on yellow
  },
  headerSubtitle: {
    fontSize: rf(theme.fontSize.sm),
    fontWeight: theme.fontWeight.medium,
    color: theme.colors.black, // Black text on yellow
    marginTop: hp(2),
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bellButton: {
    position: 'relative',
    marginRight: wp(theme.spacing.md),
  },
  logoutButton: {
    padding: wp(theme.spacing.xs),
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadge: {
    backgroundColor: theme.colors.error,
    borderRadius: wp(10),
    minWidth: wp(20),
    height: wp(20),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp(6),
    position: 'absolute',
    top: wp(-8),
    right: wp(-8),
    zIndex: 1,
  },
  notificationText: {
    color: theme.colors.white,
    fontSize: rf(theme.fontSize.xs),
    fontWeight: theme.fontWeight.bold,
  },
  greetingCard: {
    backgroundColor: theme.colors.white,
    margin: wp(theme.spacing.md),
    marginTop: hp(theme.spacing.md),
    padding: wp(theme.spacing.md),
    borderRadius: wp(theme.borderRadius.lg),
    ...theme.shadows.small,
  },
  greetingText: {
    fontSize: rf(theme.fontSize.xl),
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: hp(theme.spacing.xs / 2),
  },
  studentName: {
    fontSize: rf(theme.fontSize.sm),
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeight.regular,
  },
  studentInfoRow: {
    flexDirection: 'row',
    marginTop: hp(theme.spacing.xs / 2),
    alignItems: 'center',
  },
  studentInfoLabel: {
    fontSize: rf(theme.fontSize.xs),
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeight.medium,
    marginRight: wp(theme.spacing.xs),
  },
  studentInfoValue: {
    fontSize: rf(theme.fontSize.xs),
    color: theme.colors.text,
    fontWeight: theme.fontWeight.semibold,
  },
  section: {
    padding: wp(theme.spacing.lg),
  },
  sectionTitle: {
    fontSize: rf(theme.fontSize.lg),
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: hp(theme.spacing.md),
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  serviceCard: {
    backgroundColor: theme.colors.card,
    width: '48%',
    padding: wp(theme.spacing.md),
    borderRadius: wp(theme.borderRadius.lg),
    alignItems: 'center',
    marginBottom: hp(theme.spacing.md),
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.small,
  },
  serviceIcon: {
    fontSize: rf(36),
    marginBottom: hp(theme.spacing.xs),
    backgroundColor: 'rgba(255, 215, 0, 0.15)', // Light yellow circular background for icons
    padding: wp(theme.spacing.sm),
    borderRadius: wp(theme.borderRadius.full), // Circular background
    width: wp(60),
    height: wp(60),
    justifyContent: 'center',
    alignItems: 'center',
  },
  serviceLabel: {
    fontSize: rf(theme.fontSize.sm),
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    textAlign: 'center',
  },
  card: {
    backgroundColor: theme.colors.card,
    padding: wp(theme.spacing.md),
    borderRadius: wp(theme.borderRadius.lg),
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.small,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(theme.spacing.sm),
  },
  cardTitle: {
    fontSize: rf(theme.fontSize.lg),
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: wp(theme.spacing.sm),
    paddingVertical: hp(theme.spacing.xs),
    borderRadius: wp(theme.borderRadius.xl),
  },
  statusText: {
    color: theme.colors.white,
    fontSize: rf(theme.fontSize.xs),
    fontWeight: theme.fontWeight.semibold,
  },
  cardDetail: {
    fontSize: rf(theme.fontSize.sm),
    color: theme.colors.textSecondary,
    marginBottom: hp(theme.spacing.xs),
  },
  noticeCard: {
    backgroundColor: theme.colors.card,
    padding: wp(theme.spacing.md),
    borderRadius: wp(theme.borderRadius.lg),
    marginBottom: hp(theme.spacing.sm),
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.small,
  },
  noticeTitle: {
    fontSize: rf(theme.fontSize.lg),
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: hp(theme.spacing.xs),
  },
  noticeDescription: {
    fontSize: rf(theme.fontSize.sm),
    color: theme.colors.textSecondary,
    marginBottom: hp(theme.spacing.xs),
  },
  noticeDate: {
    fontSize: rf(theme.fontSize.xs),
    color: theme.colors.textMuted,
  },
  apiStatusBanner: {
    marginHorizontal: wp(theme.spacing.lg),
    marginTop: hp(theme.spacing.sm),
    marginBottom: hp(theme.spacing.sm),
    padding: wp(theme.spacing.lg),
    borderRadius: wp(theme.borderRadius.md),
    borderWidth: 2,
    ...theme.shadows.medium,
    minHeight: hp(50),
  },
  apiStatusBannerOnline: {
    backgroundColor: '#E8F5E9',
    borderColor: '#4CAF50',
  },
  apiStatusBannerOffline: {
    backgroundColor: '#FFEBEE',
    borderColor: '#F44336',
  },
  apiStatusBannerChecking: {
    backgroundColor: '#FFF9C4',
    borderColor: '#FFC107',
  },
  apiStatusContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(theme.spacing.sm),
  },
  apiStatusText: {
    flex: 1,
    fontSize: rf(theme.fontSize.md),
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
  },
});

