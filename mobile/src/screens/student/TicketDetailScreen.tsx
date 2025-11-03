import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { Ticket } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { format } from 'date-fns';
import { theme } from '../../theme/theme';

export const TicketDetailScreen = ({ navigation, route }: any) => {
  const { user } = useAuthStore();
  const { ticketId } = route.params;
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTicketDetail();
  }, [ticketId]);

  const fetchTicketDetail = async () => {
    try {
      const response = await apiService.get<{ data: Ticket }>(
        `${APP_CONFIG.ENDPOINTS.TICKETS}/${ticketId}`
      );
      setTicket(response.data);
    } catch (error) {
      console.error('Error fetching ticket:', error);
      // Mock data for demo
      setTicket({
        id: ticketId,
        student_id: user?.id || 1,
        student_name: user?.name || 'John Doe',
        student_room: 'A-101',
        title: 'AC Not Working',
        description: 'Air conditioner in room not functioning properly. The AC unit is making strange noises and not cooling effectively.',
        request_type: 'repair_maintenance',
        category: 'repair_maintenance',
        status: 'pending',
        submitted_date_time: '2025-10-15T10:30:00Z',
        time_elapsed: '2 days',
        department: 'Maintenance',
        photos: [],
        created_at: '2025-10-15T10:30:00Z',
        updated_at: '2025-10-15T10:30:00Z',
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done':
        return theme.colors.success;
      case 'pending':
        return theme.colors.warning;
      case 'in_progress':
        return '#FF9800';
      default:
        return theme.colors.textMuted;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'done':
        return 'DONE';
      case 'pending':
        return 'PENDING';
      case 'in_progress':
        return 'IN PROGRESS';
      default:
        return status.toUpperCase();
    }
  };

  const calculateTimeElapsed = (createdAt: string) => {
    const now = new Date();
    const created = new Date(createdAt);
    const diffInMs = now.getTime() - created.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);
    
    if (diffInDays > 0) {
      return `${diffInDays} day${diffInDays > 1 ? 's' : ''}`;
    } else if (diffInHours > 0) {
      return `${diffInHours} hour${diffInHours > 1 ? 's' : ''}`;
    } else {
      const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
      return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''}`;
    }
  };

  if (loading || !ticket) {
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
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.white} />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ticket Details</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Request Type */}
        <View style={styles.section}>
          <Text style={styles.label}>Request Type</Text>
          <Text style={styles.value}>
            {ticket.request_type === 'repair_maintenance' 
              ? 'Repair Maintenance' 
              : 'House Keeping'}
          </Text>
        </View>

        {/* Submitted Date and Time */}
        <View style={styles.section}>
          <Text style={styles.label}>Submitted Date and Time</Text>
          <Text style={styles.value}>
            {format(new Date(ticket.created_at), 'MMM dd, yyyy HH:mm')}
          </Text>
        </View>

        {/* Time Elapsed */}
        <View style={styles.section}>
          <Text style={styles.label}>Time Elapsed</Text>
          <Text style={styles.value}>
            {ticket.time_elapsed || calculateTimeElapsed(ticket.created_at)}
          </Text>
        </View>

        {/* Status */}
        <View style={styles.section}>
          <Text style={styles.label}>Status</Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(ticket.status) },
            ]}>
            <Text style={styles.statusText}>
              {getStatusLabel(ticket.status)}
            </Text>
          </View>
        </View>

        {/* Request Description */}
        <View style={styles.section}>
          <Text style={styles.label}>Request Description</Text>
          <Text style={styles.descriptionText}>{ticket.description}</Text>
        </View>

        {/* Attachments (Photos) - Optional */}
        {ticket.photos && ticket.photos.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.label}>Attachments</Text>
            <View style={styles.photosContainer}>
              {ticket.photos.map((photo, index) => (
                <Image
                  key={index}
                  source={{ uri: photo }}
                  style={styles.photo}
                  resizeMode="cover"
                />
              ))}
            </View>
          </View>
        )}

        {/* Submitted Date (again, as per requirement) */}
        <View style={styles.section}>
          <Text style={styles.label}>Submitted Date</Text>
          <Text style={styles.value}>
            {format(new Date(ticket.created_at), 'MMM dd, yyyy')}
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
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  backButtonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.medium,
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
    alignSelf: 'flex-start',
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
  photosContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    marginTop: theme.spacing.sm,
  },
  photo: {
    width: 100,
    height: 100,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
  },
});

