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
import { GuestEntry } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { format } from 'date-fns';
import { theme } from '../../theme/theme';
import { errorHandler } from '../../utils/errorHandler';
import { ErrorState, LoadingState } from '../../components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { wp, hp, rf } from '../../utils/responsive.util';

export const GuestEntryPreviewScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const [guestEntries, setGuestEntries] = useState<GuestEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchGuestEntries();
  }, []);

  const fetchGuestEntries = async () => {
    try {
      setError(null);
      setLoading(true);
      const response = await apiService.get<{ data: GuestEntry[] }>(
        APP_CONFIG.ENDPOINTS.GUEST_ENTRIES
      );
      setGuestEntries(response.data || []);
    } catch (err) {
      const errorDetails = errorHandler.handleError(err);
      setError(errorDetails.message);
      setGuestEntries([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchGuestEntries();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return theme.colors.success;
      case 'pending':
        return '#FFA500'; // Orange/yellow for pending
      case 'rejected':
        return theme.colors.error;
      default:
        return theme.colors.textMuted;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return 'checkmark-circle';
      case 'pending':
        return 'time-outline';
      case 'rejected':
        return 'close-circle';
      default:
        return 'help-circle-outline';
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, hp(20)) + hp(theme.spacing.lg) }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={wp(20)} color={theme.colors.black} />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Guest Entry</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Section Header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionHeaderTitle}>Guest Entry</Text>
        <Text style={styles.sectionHeaderSubtitle}>
          {guestEntries.length} requests found
        </Text>
      </View>

      {/* Guest Entries List */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {loading ? (
          <LoadingState message="Loading guest entry requests..." />
        ) : error ? (
          <ErrorState error={error} onRetry={fetchGuestEntries} />
        ) : guestEntries.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name="people-outline"
              size={wp(64)}
              color={theme.colors.textSecondary}
              style={styles.emptyIcon}
            />
            <Text style={styles.emptyTitle}>No Guest Entry Requests</Text>
            <Text style={styles.emptySubtitle}>
              You haven't submitted any guest entry requests yet
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => navigation.navigate('GuestEntryForm')}>
              <Text style={styles.emptyButtonText}>Create First Guest Entry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          guestEntries.map((guestEntry) => (
            <TouchableOpacity
              key={guestEntry.id}
              style={styles.guestEntryCard}
              onPress={() => navigation.navigate('GuestEntryDetail', { guestEntryId: guestEntry.id })}>
              {/* Title and Status */}
              <View style={styles.guestEntryHeaderRow}>
                <View style={styles.guestEntryTitleContainer}>
                  <Text style={styles.guestEntryTitle}>{guestEntry.title || 'Guest Entry'}</Text>
                  <Text style={styles.guestEntryId}>ID: REQ{guestEntry.id?.toString().padStart(3, '0') || '000'}</Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(guestEntry.status) },
                  ]}>
                  <Ionicons 
                    name={getStatusIcon(guestEntry.status)} 
                    size={wp(14)} 
                    color={theme.colors.white} 
                    style={styles.statusIcon}
                  />
                  <Text style={styles.statusText}>
                    {guestEntry.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              {/* Description */}
              <Text style={styles.guestEntryDescription} numberOfLines={2}>
                {guestEntry.description || guestEntry.purpose_to_visit || 'No description'}
              </Text>

              {/* Submitted Date */}
              <Text style={styles.guestEntryDate}>
                Submitted: {format(new Date(guestEntry.submitted_date || guestEntry.created_at), 'MMM dd, yyyy')}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('GuestEntryForm')}
        accessibilityRole="button"
        accessibilityLabel="Create new guest entry request">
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
  },
  placeholder: {
    width: wp(theme.spacing.xxl * 1.5),
  },
  sectionHeader: {
    padding: wp(theme.spacing.lg),
    paddingBottom: hp(theme.spacing.md),
    backgroundColor: theme.colors.background,
  },
  sectionHeaderTitle: {
    fontSize: rf(theme.fontSize.xl),
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: hp(theme.spacing.xs),
  },
  sectionHeaderSubtitle: {
    fontSize: rf(theme.fontSize.sm),
    color: theme.colors.textSecondary,
  },
  content: {
    flex: 1,
    padding: wp(theme.spacing.md),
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
  guestEntryCard: {
    backgroundColor: theme.colors.card,
    borderRadius: wp(theme.borderRadius.lg),
    padding: wp(theme.spacing.md),
    marginBottom: hp(theme.spacing.md),
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.small,
  },
  guestEntryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: hp(theme.spacing.sm),
    gap: wp(theme.spacing.sm),
  },
  guestEntryTitleContainer: {
    flex: 1,
  },
  guestEntryTitle: {
    fontSize: rf(theme.fontSize.lg),
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: hp(theme.spacing.xs / 2),
  },
  guestEntryId: {
    fontSize: rf(theme.fontSize.sm),
    color: theme.colors.textSecondary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(theme.spacing.sm),
    paddingVertical: hp(theme.spacing.xs),
    borderRadius: wp(theme.borderRadius.xl),
    alignSelf: 'flex-start',
    gap: wp(4),
  },
  statusIcon: {
    marginRight: wp(2),
  },
  statusText: {
    color: theme.colors.white,
    fontSize: rf(theme.fontSize.xs),
    fontWeight: theme.fontWeight.semibold,
  },
  guestEntryDescription: {
    fontSize: rf(theme.fontSize.md),
    color: theme.colors.textSecondary,
    marginBottom: hp(theme.spacing.sm),
    lineHeight: hp(20),
  },
  guestEntryDate: {
    fontSize: rf(theme.fontSize.sm),
    color: theme.colors.textMuted,
  },
});

