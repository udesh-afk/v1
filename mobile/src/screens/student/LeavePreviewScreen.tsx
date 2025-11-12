import React, { useState, useEffect } from 'react';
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
import { Leave } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { format } from 'date-fns';
import { theme } from '../../theme/theme';
import { errorHandler } from '../../utils/errorHandler';
import { ErrorState, LoadingState } from '../../components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { wp, hp, rf } from '../../utils/responsive.util';

export const LeavePreviewScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      setError(null);
      setLoading(true);
      const response = await apiService.get<{ data: Leave[] }>(
        APP_CONFIG.ENDPOINTS.LEAVES
      );
      setLeaves(response.data || []);
    } catch (err) {
      const errorDetails = errorHandler.handleError(err);
      setError(errorDetails.message);
      setLeaves([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchLeaves();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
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
        <Text style={styles.headerTitle}>
          Leaves
        </Text>
        <View style={styles.headerRight} />
      </View>

      {/* Leaves List */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {loading ? (
          <LoadingState message="Loading leaves..." />
        ) : error ? (
          <ErrorState error={error} onRetry={fetchLeaves} />
        ) : leaves.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name="calendar-outline"
              size={wp(64)}
              color={theme.colors.textSecondary}
              style={styles.emptyIcon}
            />
            <Text style={styles.emptyTitle}>No Leave Requests</Text>
            <Text style={styles.emptySubtitle}>
              You haven't submitted any leave requests yet
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => navigation.navigate('LeaveForm')}>
              <Text style={styles.emptyButtonText}>Create First Leave</Text>
            </TouchableOpacity>
          </View>
        ) : (
          leaves.map((leave) => (
            <TouchableOpacity
              key={leave.id}
              style={styles.leaveCard}
              onPress={() => navigation.navigate('LeaveDetail', { leaveId: leave.id })}>
              {/* Title of the leave */}
              <Text style={styles.leaveTitle}>{leave.title}</Text>

              <View style={styles.leaveRow}>
                {/* Unique ID */}
                <View style={styles.leaveInfo}>
                  <Text style={styles.leaveLabel}>Unique ID:</Text>
                  <Text style={styles.leaveValue}>{leave.unique_id}</Text>
                </View>

                {/* Status on right side */}
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(leave.status) },
                  ]}>
                  <Text style={styles.statusText}>
                    {leave.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              {/* Description */}
              <Text style={styles.leaveDescription} numberOfLines={2}>
                {leave.description}
              </Text>

              {/* Date on submitted */}
              <Text style={styles.leaveDate}>
                Submitted: {format(new Date(leave.submitted_date), 'MMM dd, yyyy')}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('LeaveForm')}
        accessibilityRole="button"
        accessibilityLabel="Create new leave request">
        <Ionicons name="add" size={wp(28)} color={theme.colors.black} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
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
  fab: {
    position: 'absolute',
    right: wp(theme.spacing.lg),
    bottom: hp(theme.spacing.xl * 1.5),
    width: wp(56),
    height: wp(56),
    borderRadius: wp(28),
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  content: {
    flex: 1,
    padding: wp(theme.spacing.md),
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: hp(theme.spacing.xxl),
  },
  emptyIcon: {
    marginBottom: hp(theme.spacing.md),
  },
  emptyTitle: {
    fontSize: rf(theme.fontSize.xl),
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: hp(theme.spacing.sm),
  },
  emptySubtitle: {
    fontSize: rf(theme.fontSize.md),
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: hp(theme.spacing.lg),
  },
  emptyButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: wp(theme.spacing.xl),
    paddingVertical: hp(theme.spacing.md),
    borderRadius: wp(theme.borderRadius.md),
  },
  emptyButtonText: {
    color: theme.colors.white,
    fontSize: rf(theme.fontSize.md),
    fontWeight: theme.fontWeight.semibold,
  },
  leaveCard: {
    backgroundColor: theme.colors.card,
    borderRadius: wp(theme.borderRadius.lg),
    padding: wp(theme.spacing.md),
    marginBottom: hp(theme.spacing.md),
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.small,
  },
  leaveTitle: {
    fontSize: rf(theme.fontSize.lg),
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: hp(theme.spacing.sm),
  },
  leaveRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(theme.spacing.sm),
  },
  leaveInfo: {
    flex: 1,
  },
  leaveLabel: {
    fontSize: rf(theme.fontSize.sm),
    color: theme.colors.textMuted,
    marginBottom: hp(theme.spacing.xs),
  },
  leaveValue: {
    fontSize: rf(theme.fontSize.md),
    color: theme.colors.text,
    fontWeight: theme.fontWeight.medium,
  },
  statusBadge: {
    paddingHorizontal: wp(theme.spacing.md),
    paddingVertical: hp(theme.spacing.sm),
    borderRadius: wp(theme.borderRadius.xl),
    alignSelf: 'flex-start',
  },
  statusText: {
    color: theme.colors.white,
    fontSize: rf(theme.fontSize.xs),
    fontWeight: theme.fontWeight.semibold,
  },
  leaveDescription: {
    fontSize: rf(theme.fontSize.sm),
    color: theme.colors.textSecondary,
    marginBottom: hp(theme.spacing.sm),
    lineHeight: hp(20),
  },
  leaveDate: {
    fontSize: rf(theme.fontSize.xs),
    color: theme.colors.textMuted,
  },
});

