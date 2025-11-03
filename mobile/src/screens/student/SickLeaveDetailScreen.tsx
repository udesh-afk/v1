import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { SickLeave } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { format } from 'date-fns';
import { theme } from '../../theme/theme';

export const SickLeaveDetailScreen = ({ navigation, route }: any) => {
  const { user } = useAuthStore();
  const { sickLeaveId } = route.params;
  const [sickLeave, setSickLeave] = useState<SickLeave | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSickLeaveDetail();
  }, [sickLeaveId]);

  const fetchSickLeaveDetail = async () => {
    try {
      const response = await apiService.get<{ data: SickLeave }>(
        `${APP_CONFIG.ENDPOINTS.SICK_LEAVES}/${sickLeaveId}`
      );
      setSickLeave(response.data);
    } catch (error) {
      console.error('Error fetching sick leave:', error);
      // Mock data
      setSickLeave({
        id: sickLeaveId,
        unique_id: 'SLK-ABC12345',
        title: 'Fever and Cold',
        description: 'High fever and severe cold symptoms',
        illness: 'Fever and Cold',
        illness_details: 'High fever and severe cold symptoms',
        need_medical_attention: true,
        contact_parents: false,
        status: 'approved',
        rejection_reason: 'Rejected due to insufficient documentation',
        submitted_date: '2025-10-15T10:30:00Z',
        created_at: '2025-10-15T10:30:00Z',
      });
    } finally {
      setLoading(false);
    }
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

  if (loading || !sickLeave) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color={theme.colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sick Leave Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Illness for sick leave - Status on right side */}
        <View style={styles.statusRow}>
          <Text style={styles.label}>Illness for Sick Leave</Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(sickLeave.status) },
            ]}>
            <Text style={styles.statusText}>
              {sickLeave.status.toUpperCase()}
              {sickLeave.rejection_reason && ' (with reason)'}
            </Text>
          </View>
        </View>
        <Text style={styles.value}>{sickLeave.illness}</Text>

        {/* Unique ID */}
        <View style={styles.section}>
          <Text style={styles.label}>Unique ID</Text>
          <Text style={styles.value}>{sickLeave.unique_id}</Text>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.label}>Description</Text>
          <Text style={styles.descriptionText}>{sickLeave.description}</Text>
        </View>

        {/* Submitted Date */}
        <View style={styles.section}>
          <Text style={styles.label}>Submitted Date</Text>
          <Text style={styles.value}>
            {format(new Date(sickLeave.submitted_date), 'MMM dd, yyyy HH:mm')}
          </Text>
        </View>
      </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.lg,
    paddingTop: theme.spacing.xl * 2,
  },
  closeButton: {
    padding: theme.spacing.xs,
  },
  headerTitle: {
    color: theme.colors.white,
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: theme.spacing.xl,
    color: theme.colors.textSecondary,
  },
  content: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  section: {
    marginBottom: theme.spacing.lg,
  },
  label: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textMuted,
    fontWeight: theme.fontWeight.medium,
    marginBottom: theme.spacing.xs,
  },
  value: {
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    fontWeight: theme.fontWeight.semibold,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.xl,
  },
  statusText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
  },
  descriptionText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
});

