import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  Image,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { User } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { theme } from '../../theme/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { wp, hp, rf } from '../../utils/responsive.util';
import { errorHandler } from '../../utils/errorHandler';
import { ErrorState, LoadingState } from '../../components';
import { tenantService } from '../../services/tenant.service';
import { StorageService } from '../../services/storage.service';

export const ProfileScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuthStore();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    // Declare variables outside try block for use in catch
    const selectedTenant = tenantService.getSelectedTenant();
    const token = StorageService.get(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    
    try {
      setError(null);
      setLoading(true);

      // Check if tenant is selected
      if (!selectedTenant) {
        setError('No tenant selected. Please select a tenant first.');
        setLoading(false);
        setRefreshing(false);
        return;
      }

      // Check if user is authenticated
      if (!token) {
        setError('Not authenticated. Please login first.');
        setLoading(false);
        setRefreshing(false);
        return;
      }

      // Ensure API base URL is updated
      apiService.updateBaseUrl();

      // Make the API call
      const response = await apiService.get<{ data: any } | any>(
        APP_CONFIG.ENDPOINTS.PROFILE
      );
      
      // Handle both response structures: { data: User } or User directly
      // Also handle nested user object: { data: { user: User } } or { user: User }
      let profileData = (response as any).data || response;
      if (profileData?.user) {
        profileData = profileData.user;
      }
      
      // Store the full profile data (including all student fields from API)
      setProfile(profileData as any);
      console.log('Profile data fetched:', profileData);
    } catch (err: any) {
      const errorDetails = errorHandler.handleError(err);
      
      // Better error messages for different error types
      let errorMessage = 'Failed to fetch profile. Please try again.';
      
      if (!err.response) {
        // Network error (no response from server)
        if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
          errorMessage = 'Request timeout. Please check your internet connection and try again.';
        } else if (err.message?.includes('Network') || err.code === 'ERR_NETWORK') {
          errorMessage = 'Network error. Please check your internet connection and ensure the API server is reachable.';
        } else {
          errorMessage = `Network error: ${err.message || 'Unable to connect to server'}`;
        }
      } else if (err.response?.status === 401) {
        errorMessage = 'Authentication failed. Your session may have expired. Please login again.';
      } else if (err.response?.status === 403) {
        errorMessage = 'Access forbidden. You may not have permission to access this resource.';
      } else if (err.response?.status === 404) {
        errorMessage = 'Profile endpoint not found. Please check API configuration.';
      } else if (err.response?.status === 500) {
        errorMessage = 'Server error. Please try again later.';
      } else {
        errorMessage = errorDetails.message || `Error: ${err.response?.status || 'Unknown error'}`;
      }
      
      setError(errorMessage);
      console.error('Error fetching profile from API:', {
        message: err?.message,
        code: err?.code,
        status: err?.response?.status,
        statusText: err?.response?.statusText,
        data: err?.response?.data,
        endpoint: APP_CONFIG.ENDPOINTS.PROFILE,
        baseURL: apiService.getBaseUrl(),
        tenant: selectedTenant?.code,
        hasToken: !!token,
        fullError: err
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProfile();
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

  const handleChangePassword = () => {
    Alert.alert('Coming Soon', 'Password change will be available soon!');
  };

  const handleSupport = () => {
    Alert.alert('Support', 'Contact: support@maphms.com\nPhone: +91-9876543210');
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'student':
        return 'Student';
      case 'campus_manager':
        return 'Campus Manager';
      case 'rector':
        return 'Rector';
      case 'warden':
        return 'Warden';
      case 'guard':
        return 'Guard';
      case 'supervisor':
        return 'Supervisor';
      case 'manager':
        return 'Manager';
      default:
        return role;
    }
  };

  // Only use profile data from API, fallback to user store if profile is not yet loaded
  const profileData = profile || (loading ? null : user);
  
  // Helper to safely get nested values
  const getField = (field: string, defaultValue: string = 'N/A') => {
    if (!profileData) return defaultValue;
    const value = (profileData as any)[field];
    return value !== null && value !== undefined && value !== '' ? String(value) : defaultValue;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, hp(20)) + hp(theme.spacing.lg) }]}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={wp(20)} color={theme.colors.black} />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {loading ? (
          <LoadingState message="Loading profile..." />
        ) : error ? (
          <ErrorState error={error} onRetry={fetchProfile} />
        ) : (
          <>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            {profileData?.avatar ? (
              <Image source={{ uri: profileData.avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>
                  {profileData?.name?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.userName}>{profileData?.name}</Text>
          <Text style={styles.userRole}>
            {getRoleDisplayName(profileData?.role || '')}
          </Text>
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Name</Text>
              <Text style={styles.infoValue}>{getField('name')}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{getField('phone')}</Text>
            </View>
            {getField('email') !== 'N/A' && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{getField('email')}</Text>
              </View>
            )}
            {getField('student_uid') !== 'N/A' && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Student ID</Text>
                <Text style={styles.infoValue}>{getField('student_uid')}</Text>
              </View>
            )}
            {getField('room_number') !== 'N/A' && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Room Number</Text>
                <Text style={styles.infoValue}>{getField('room_number')}</Text>
              </View>
            )}
            {getField('hostel_name') !== 'N/A' && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Hostel</Text>
                <Text style={styles.infoValue}>{getField('hostel_name')}</Text>
              </View>
            )}
            {getField('campus_name') !== 'N/A' && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Campus</Text>
                <Text style={styles.infoValue}>{getField('campus_name')}</Text>
              </View>
            )}
            {getField('admission_number') !== 'N/A' && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Admission Number</Text>
                <Text style={styles.infoValue}>{getField('admission_number')}</Text>
              </View>
            )}
            {getField('roll_number') !== 'N/A' && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Roll Number</Text>
                <Text style={styles.infoValue}>{getField('roll_number')}</Text>
              </View>
            )}
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Role</Text>
              <Text style={styles.infoValue}>
                {getRoleDisplayName(profileData?.role || '')}
              </Text>
            </View>
          </View>
        </View>

        {/* Academic Information */}
        {(getField('course') !== 'N/A' || getField('batch') !== 'N/A' || getField('department') !== 'N/A') && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Academic Information</Text>
            <View style={styles.infoCard}>
              {getField('course') !== 'N/A' && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Course</Text>
                  <Text style={styles.infoValue}>{getField('course')}</Text>
                </View>
              )}
              {getField('department') !== 'N/A' && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Department</Text>
                  <Text style={styles.infoValue}>{getField('department')}</Text>
                </View>
              )}
              {getField('batch') !== 'N/A' && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Batch</Text>
                  <Text style={styles.infoValue}>{getField('batch')}</Text>
                </View>
              )}
              {getField('year') !== 'N/A' && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Year</Text>
                  <Text style={styles.infoValue}>{getField('year')}</Text>
                </View>
              )}
              {getField('semester') !== 'N/A' && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Semester</Text>
                  <Text style={styles.infoValue}>{getField('semester')}</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsCard}>
            <TouchableOpacity
              style={styles.actionItem}
              onPress={handleChangePassword}>
              <View style={styles.actionIcon}>
                <Ionicons name="lock-closed-outline" size={18} color={theme.colors.primary} />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Change Password</Text>
                <Text style={styles.actionSubtitle}>Update your password</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => navigation.navigate('RoomChangePreview')}>
              <View style={styles.actionIcon}>
                <Ionicons name="home-outline" size={18} color={theme.colors.primary} />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Room Change</Text>
                <Text style={styles.actionSubtitle}>Request a room change</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem} onPress={handleSupport}>
              <View style={styles.actionIcon}>
                <Ionicons name="help-circle-outline" size={18} color={theme.colors.primary} />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Support</Text>
                <Text style={styles.actionSubtitle}>Get help and support</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* App Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Information</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>App Version</Text>
              <Text style={styles.infoValue}>{APP_CONFIG.APP_VERSION}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Build Type</Text>
              <Text style={styles.infoValue}>
                {APP_CONFIG.BUILD_VARIANT === 'student' ? 'Student App' : 'Staff App'}
              </Text>
            </View>
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color={theme.colors.black} />
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            © 2025 MAP HMS. All rights reserved.
          </Text>
        </View>
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  header: {
    backgroundColor: theme.colors.primary,
    padding: wp(theme.spacing.lg),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(theme.spacing.xs),
    padding: wp(theme.spacing.sm),
  },
  backButtonText: {
    color: theme.colors.black,
    fontSize: rf(theme.fontSize.md),
    fontWeight: theme.fontWeight.semibold,
  },
  headerTitle: {
    color: theme.colors.black,
    fontSize: rf(theme.fontSize.xl),
    fontWeight: theme.fontWeight.bold,
    textAlign: 'center',
    flex: 1,
  },
  headerRight: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  profileHeader: {
    backgroundColor: theme.colors.white,
    alignItems: 'center',
    padding: theme.spacing.xl,
    marginBottom: theme.spacing.md,
  },
  avatarContainer: {
    marginBottom: theme.spacing.md,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.success,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.xxxl,
    fontWeight: theme.fontWeight.bold,
  },
  userName: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  userRole: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  section: {
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  infoCard: {
    backgroundColor: theme.colors.white,
    padding: theme.spacing.lg,
    marginHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.sm,
    ...theme.shadows.small,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  infoLabel: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeight.medium,
  },
  infoValue: {
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    fontWeight: theme.fontWeight.semibold,
    textAlign: 'right',
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  actionsCard: {
    backgroundColor: theme.colors.white,
    marginHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.sm,
    ...theme.shadows.small,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  actionArrow: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.textMuted,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.error,
    margin: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.sm,
  },
  logoutButtonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
  footer: {
    alignItems: 'center',
    padding: theme.spacing.lg,
    marginTop: theme.spacing.lg,
  },
  footerText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textMuted,
  },
});

