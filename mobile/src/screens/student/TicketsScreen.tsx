import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { Ticket } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { format } from 'date-fns';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { theme } from '../../theme/theme';
import { errorHandler } from '../../utils/errorHandler';
import { ErrorState, LoadingState } from '../../components';
import { validateRequired, validateMinLength, sanitizeText } from '../../utils/validation';
import { hapticService } from '../../services/haptic.service';
import { wp, hp, rf } from '../../utils/responsive.util';
import { HousekeepingIcon } from '../../components/HousekeepingIcon';
import { RepairIcon } from '../../components/RepairIcon';
import { SportsIcon } from '../../components/SportsIcon';

export const TicketsScreen = ({ navigation, route }: any) => {
  const { user } = useAuthStore();
  const categoryFilter = route?.params?.category; // 'housekeeping' or 'repair_maintenance'
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newTicket, setNewTicket] = useState({
    title: '',
    issue: '',
    description: '',
    request_type: categoryFilter || '',
    photos: [] as string[],
  });

  const requestTypes = [
    { value: 'repair_maintenance', label: 'Repair Maintenance' },
    { value: 'housekeeping', label: 'House Keeping' },
  ];

  const fetchTickets = async () => {
    try {
      setError(null);
      setLoading(true);
      const response = await apiService.get<{ data: Ticket[] }>(
        APP_CONFIG.ENDPOINTS.TICKETS
      );
      setTickets(response.data || []);
    } catch (err) {
      const errorDetails = errorHandler.handleError(err);
      setError(errorDetails.message);
      setTickets([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTickets();
  };

  const handleCreateTicket = async () => {
    // Validate title
    const titleValidation = validateRequired(newTicket.title, 'Title');
    if (!titleValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', titleValidation.error);
      return;
    }
    
    // Validate issue
    const issueValidation = validateRequired(newTicket.issue, 'Issue');
    if (!issueValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', issueValidation.error);
      return;
    }
    
    // Validate description
    const descriptionValidation = validateRequired(newTicket.description, 'Description');
    if (!descriptionValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', descriptionValidation.error);
      return;
    }
    
    const minLengthValidation = validateMinLength(newTicket.description, 20, 'Description');
    if (!minLengthValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', minLengthValidation.error);
      return;
    }
    
    // Validate request type
    if (!newTicket.request_type) {
      hapticService.onError();
      Alert.alert('Validation Error', 'Please select a request type');
      return;
    }

    try {
      await apiService.post(APP_CONFIG.ENDPOINTS.TICKETS, {
        title: sanitizeText(newTicket.title),
        issue: sanitizeText(newTicket.issue),
        description: sanitizeText(newTicket.description),
        request_type: newTicket.request_type,
        category: newTicket.request_type,
        photos: newTicket.photos,
      });

      hapticService.onSuccess();
      Alert.alert('Success', 'Request created successfully');
      setShowCreateModal(false);
      setNewTicket({
        title: '',
        issue: '',
        description: '',
        request_type: categoryFilter || '',
        photos: [],
      });
      fetchTickets();
    } catch (err) {
      hapticService.onError();
      const errorDetails = errorHandler.handleError(err);
      Alert.alert('Error', errorDetails.message);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done':
      case 'resolved':
        return theme.colors.success;
      case 'pending':
        return '#FFA500'; // Orange/yellow for pending
      case 'in_progress':
        return '#4A90E2'; // Light blue for in progress
      case 'closed':
        return theme.colors.textMuted;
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
      case 'resolved':
        return 'RESOLVED';
      case 'closed':
        return 'CLOSED';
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

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.black} />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {categoryFilter === 'housekeeping' ? 'House Keeping' :
           categoryFilter === 'repair_maintenance' ? 'Repair & Maintenance' :
           'Requests'}
        </Text>
        <View style={styles.placeholder} />
      </View>

      {/* Category Selection (when no category filter) */}
      {!categoryFilter && (
        <View style={styles.categorySelection}>
          <Text style={styles.categorySelectionTitle}>Select Request Type</Text>
          <View style={styles.categoryButtons}>
            <TouchableOpacity
              style={styles.categoryButton}
              onPress={() => navigation.navigate('Tickets', { category: 'repair_maintenance' })}>
              <View style={styles.categoryIcon}>
                <RepairIcon size={wp(24)} />
              </View>
              <Text style={styles.categoryButtonText}>Repair & Maintenance</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.categoryButton}
              onPress={() => navigation.navigate('Tickets', { category: 'housekeeping' })}>
              <View style={styles.categoryIcon}>
                <HousekeepingIcon size={wp(24)} />
              </View>
              <Text style={styles.categoryButtonText}>Housekeeping</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.categoryButton}
              onPress={() => {
                hapticService.onButtonPress();
                navigation.navigate('GuestEntryPreview');
              }}>
              <View style={styles.categoryIcon}>
                <Ionicons name="people-outline" size={wp(24)} color="#000000" />
              </View>
              <Text style={styles.categoryButtonText}>Guest Entry</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.categoryButton}
              onPress={() => {
                hapticService.onButtonPress();
                navigation.navigate('SportsBooking');
              }}>
              <View style={styles.categoryIcon}>
                <SportsIcon size={wp(24)} />
              </View>
              <Text style={styles.categoryButtonText}>Sports Booking Slot</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Section Header for Repair & Maintenance */}
      {categoryFilter === 'repair_maintenance' && (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionHeaderTitle}>Repair & Maintenance</Text>
          <Text style={styles.sectionHeaderSubtitle}>
            {tickets.filter((t) => t.request_type === 'repair_maintenance').length} requests found
          </Text>
        </View>
      )}

      {/* Section Header for Housekeeping */}
      {categoryFilter === 'housekeeping' && (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionHeaderTitle}>Housekeeping</Text>
          <Text style={styles.sectionHeaderSubtitle}>
            {tickets.filter((t) => t.request_type === 'housekeeping').length} requests found
          </Text>
        </View>
      )}

      {/* Requests List */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {loading ? (
          <LoadingState message="Loading requests..." />
        ) : error ? (
          <ErrorState error={error} onRetry={fetchTickets} />
        ) : tickets.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name="ticket-outline"
              size={wp(64)}
              color={theme.colors.textSecondary}
              style={styles.emptyIcon}
            />
            <Text style={styles.emptyTitle}>No Requests</Text>
            <Text style={styles.emptySubtitle}>
              You haven't created any requests yet
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => navigation.navigate('CreateTicket', { category: 'repair_maintenance' })}>
              <Text style={styles.emptyButtonText}>Create First Request</Text>
            </TouchableOpacity>
          </View>
        ) : (
          tickets
            .filter((ticket) => !categoryFilter || ticket.request_type === categoryFilter)
            .map((ticket) => (
            <TouchableOpacity
              key={ticket.id}
              style={styles.ticketCard}
              onPress={() => navigation.navigate('TicketDetail', { ticketId: ticket.id })}>
              {/* Title and Status */}
              <View style={styles.ticketHeaderRow}>
                <View style={styles.ticketTitleContainer}>
                  <Text style={styles.ticketTitle}>{ticket.title || ticket.issue}</Text>
                  <Text style={styles.ticketId}>ID: REQ{ticket.id?.toString().padStart(3, '0') || '000'}</Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(ticket.status) },
                  ]}>
                  <Ionicons 
                    name={ticket.status === 'in_progress' ? 'information-circle' : ticket.status === 'pending' ? 'time-outline' : 'checkmark-circle'} 
                    size={wp(14)} 
                    color={theme.colors.white} 
                    style={styles.statusIcon}
                  />
                  <Text style={styles.statusText}>
                    {getStatusLabel(ticket.status)}
                  </Text>
                </View>
              </View>

              {/* Description */}
              <Text style={styles.ticketDescription} numberOfLines={2}>
                {ticket.description || ticket.issue}
              </Text>

              {/* Submitted Date */}
              <Text style={styles.ticketSubmittedDate}>
                Submitted: {format(new Date(ticket.created_at), 'MMM dd, yyyy')}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Floating Action Button for Repair & Maintenance */}
      {categoryFilter === 'repair_maintenance' && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('CreateTicket', { category: 'repair_maintenance' })}
          accessibilityRole="button"
          accessibilityLabel="Create new repair and maintenance request">
          <Ionicons name="add" size={wp(28)} color={theme.colors.black} />
        </TouchableOpacity>
      )}

      {/* Floating Action Button for Housekeeping */}
      {categoryFilter === 'housekeeping' && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('CreateTicket', { category: 'housekeeping' })}
          accessibilityRole="button"
          accessibilityLabel="Create new housekeeping request">
          <Ionicons name="add" size={wp(28)} color={theme.colors.black} />
        </TouchableOpacity>
      )}

      {/* Create Ticket Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Create Request</Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Request Type *</Text>
              <View style={styles.requestTypeContainer}>
                {requestTypes.map((type) => (
                  <TouchableOpacity
                    key={type.value}
                    style={[
                      styles.requestTypeOption,
                      newTicket.request_type === type.value && styles.requestTypeSelected,
                    ]}
                    onPress={() =>
                      setNewTicket({ ...newTicket, request_type: type.value })
                    }>
                    <Text
                      style={[
                        styles.requestTypeOptionText,
                        newTicket.request_type === type.value && styles.requestTypeSelectedText,
                      ]}>
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Issue *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Brief description of the issue"
                value={newTicket.issue}
                onChangeText={(text) =>
                  setNewTicket({ ...newTicket, issue: text })
                }
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description *</Text>
              <TextInput
                style={styles.textArea}
                placeholder="Provide detailed information..."
                value={newTicket.description}
                onChangeText={(text) =>
                  setNewTicket({ ...newTicket, description: text })
                }
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Upload Photo / Document (Optional)</Text>
              <TouchableOpacity style={styles.uploadButton}>
                <Ionicons name="camera-outline" size={20} color={theme.colors.primary} />
                <Text style={styles.uploadButtonText}>Choose File</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.backButtonModal}
                onPress={() => setShowCreateModal(false)}>
                <Text style={styles.backButtonModalText}>Back</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleCreateTicket}>
                <Text style={styles.submitButtonText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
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
    padding: theme.spacing.lg,
    paddingTop: theme.spacing.xl * 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    padding: theme.spacing.sm,
  },
  backButtonText: {
    color: theme.colors.black, // Black text on yellow header
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
  headerTitle: {
    color: theme.colors.black, // Black text on yellow header
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
  },
  placeholder: {
    width: theme.spacing.xxl * 1.5,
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
    paddingVertical: theme.spacing.xxl,
  },
  emptyIcon: {
    marginBottom: theme.spacing.md,
  },
  emptyTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  emptySubtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  emptyButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  emptyButtonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
  ticketCard: {
    backgroundColor: theme.colors.card,
    borderRadius: wp(theme.borderRadius.lg),
    padding: wp(theme.spacing.md),
    marginBottom: hp(theme.spacing.md),
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.small,
  },
  ticketHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: hp(theme.spacing.sm),
    gap: wp(theme.spacing.sm),
  },
  ticketTitleContainer: {
    flex: 1,
  },
  ticketTitle: {
    fontSize: rf(theme.fontSize.lg),
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: hp(theme.spacing.xs / 2),
  },
  ticketId: {
    fontSize: rf(theme.fontSize.sm),
    color: theme.colors.textSecondary,
  },
  ticketDescription: {
    fontSize: rf(theme.fontSize.md),
    color: theme.colors.textSecondary,
    marginBottom: hp(theme.spacing.sm),
    lineHeight: hp(20),
  },
  ticketSubmittedDate: {
    fontSize: rf(theme.fontSize.sm),
    color: theme.colors.textMuted,
  },
  ticketDepartment: {
    flexDirection: 'row',
    marginBottom: theme.spacing.xs,
    gap: theme.spacing.xs,
  },
  ticketDepartmentLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textMuted,
    fontWeight: theme.fontWeight.medium,
  },
  ticketDepartmentValue: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  ticketTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xs,
  },
  ticketTimeText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  ticketBadges: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.xl,
  },
  priorityIcon: {
    marginRight: theme.spacing.xs,
  },
  priorityText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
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
  ticketDescription: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    marginBottom: theme.spacing.sm,
  },
  ticketDetails: {
    gap: theme.spacing.xs,
  },
  ticketDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ticketDetailLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textMuted,
    fontWeight: theme.fontWeight.medium,
  },
  ticketDetailValue: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    flex: 1,
    textAlign: 'right',
    marginLeft: theme.spacing.md,
  },
  assignedContainer: {
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.divider,
  },
  assignedText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.semibold,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.card,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    paddingTop: theme.spacing.xl * 2,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  modalTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  modalContent: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  inputGroup: {
    marginBottom: theme.spacing.lg,
  },
  inputLabel: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  textInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    backgroundColor: theme.colors.white,
  },
  requestTypeContainer: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  requestTypeOption: {
    flex: 1,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
  },
  requestTypeSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  requestTypeOptionText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeight.medium,
  },
  requestTypeSelectedText: {
    color: theme.colors.white,
    fontWeight: theme.fontWeight.semibold,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
    backgroundColor: theme.colors.surface,
    gap: theme.spacing.sm,
  },
  uploadButtonText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.medium,
  },
  modalActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
  },
  backButtonModal: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
  },
  backButtonModalText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    fontWeight: theme.fontWeight.semibold,
  },
  priorityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  priorityOption: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    backgroundColor: theme.colors.white,
  },
  priorityOptionText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeight.medium,
  },
  priorityOptionSelectedText: {
    color: theme.colors.white,
    fontWeight: theme.fontWeight.semibold,
  },
  textArea: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    backgroundColor: theme.colors.white,
    minHeight: 120,
  },
  submitButton: {
    flex: 1,
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  submitButtonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
  categorySelection: {
    backgroundColor: theme.colors.white,
    padding: wp(theme.spacing.lg),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  categorySelectionTitle: {
    fontSize: rf(theme.fontSize.lg),
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: hp(theme.spacing.md),
  },
  categoryButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryButton: {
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
  categoryIcon: {
    fontSize: rf(36),
    marginBottom: hp(theme.spacing.xs),
    backgroundColor: 'rgba(255, 215, 0, 0.15)', // Light yellow circular background for icons
    padding: wp(theme.spacing.sm),
    borderRadius: wp(theme.borderRadius.full), // Circular background
    width: wp(50),
    height: wp(50),
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryButtonText: {
    fontSize: rf(theme.fontSize.sm),
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    textAlign: 'center',
  },
});
