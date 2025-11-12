import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { APP_CONFIG } from '../../config/app.config';
import { format, addDays, addHours, isBefore, isAfter, differenceInMinutes } from 'date-fns';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { theme } from '../../theme/theme';
import { errorHandler } from '../../utils/errorHandler';
import { ErrorState, LoadingState } from '../../components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { wp, hp, rf } from '../../utils/responsive.util';

interface SportsBooking {
  id: number;
  facility_name: string;
  facility_type: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  status: 'upcoming' | 'completed' | 'cancelled' | 'no_show';
  created_at: string;
}

interface Facility {
  id: number;
  name: string;
  type: string;
  available: boolean;
}

interface TimeSlot {
  time: string;
  available: boolean;
  blocked: boolean;
}

export const SportsBookingScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const [bookings, setBookings] = useState<SportsBooking[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [facilitiesError, setFacilitiesError] = useState<string | null>(null);

  const fetchBookings = async () => {
    try {
      setError(null);
      setLoading(true);
      const response = await apiService.get<{ data: SportsBooking[] }>(
        `${APP_CONFIG.ENDPOINTS.SPORTS}/bookings`
      );
      setBookings(response.data || []);
    } catch (err) {
      const errorDetails = errorHandler.handleError(err);
      setError(errorDetails.message);
      setBookings([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchFacilities = async () => {
    try {
      setFacilitiesError(null);
      const response = await apiService.get<{ data: Facility[] }>(
        `${APP_CONFIG.ENDPOINTS.SPORTS}/facilities`
      );
      setFacilities(response.data || []);
    } catch (err) {
      const errorDetails = errorHandler.handleError(err);
      setFacilitiesError(errorDetails.message);
      setFacilities([]);
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchFacilities();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBookings();
    fetchFacilities();
  };

  const generateTimeSlots = (): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    const startHour = 6; // 06:00
    const endHour = 22; // 22:00
    
    for (let hour = startHour; hour < endHour; hour++) {
      const time = `${hour.toString().padStart(2, '0')}:00`;
      slots.push({
        time,
        available: true, // In real app, check against existing bookings
        blocked: false,
      });
    }
    
    return slots;
  };

  const getAvailableDates = () => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      dates.push(addDays(new Date(), i));
    }
    return dates;
  };

  const hasActiveBooking = () => {
    return bookings.some(b => b.status === 'upcoming');
  };

  const canCancelBooking = (booking: SportsBooking) => {
    const bookingDateTime = new Date(`${booking.booking_date}T${booking.start_time}`);
    const now = new Date();
    const minutesUntilBooking = differenceInMinutes(bookingDateTime, now);
    return minutesUntilBooking > 60; // Can cancel if more than 1 hour away
  };

  const handleBookSlot = async () => {
    if (!selectedFacility || !selectedTimeSlot) {
      Alert.alert('Error', 'Please select a facility and time slot');
      return;
    }

    if (hasActiveBooking()) {
      Alert.alert('Error', 'You already have an active upcoming booking');
      return;
    }

    try {
      await apiService.post(`${APP_CONFIG.ENDPOINTS.SPORTS}/bookings`, {
        facility_id: selectedFacility.id,
        booking_date: format(selectedDate, 'yyyy-MM-dd'),
        start_time: selectedTimeSlot,
        end_time: `${parseInt(selectedTimeSlot.split(':')[0]) + 1}:00`,
      });

      Alert.alert('Success', 'Booking confirmed successfully!');
      setShowBookingModal(false);
      setSelectedFacility(null);
      setSelectedTimeSlot(null);
      fetchBookings();
    } catch (error) {
      Alert.alert('Error', 'Failed to create booking');
    }
  };

  const handleCancelBooking = async (bookingId: number) => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.delete(`${APP_CONFIG.ENDPOINTS.SPORTS}/bookings/${bookingId}`);
              Alert.alert('Success', 'Booking cancelled successfully');
              fetchBookings();
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel booking');
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return '#4A90E2'; // Light blue for upcoming
      case 'completed':
        return theme.colors.success;
      case 'cancelled':
        return theme.colors.textMuted;
      case 'no_show':
        return theme.colors.error;
      default:
        return theme.colors.textMuted;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'information-circle';
      case 'completed':
        return 'checkmark-circle';
      case 'cancelled':
        return 'close-circle';
      case 'no_show':
        return 'alert-circle';
      default:
        return 'help-circle-outline';
    }
  };

  const getFacilityIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'basketball':
        return 'basketball-outline';
      case 'tennis':
        return 'tennisball-outline';
      case 'badminton':
        return 'tennisball-outline'; // Badminton uses tennis icon
      case 'football':
        return 'football-outline';
      case 'cricket':
        return 'baseball-outline';
      default:
        return 'walk-outline';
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
        <Text style={styles.headerTitle}>Sports Booking Slot</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Section Header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionHeaderTitle}>Sports Booking Slot</Text>
        <Text style={styles.sectionHeaderSubtitle}>
          {bookings.length} bookings found
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {/* My Bookings */}
        <View style={styles.section}>
          {loading ? (
            <LoadingState message="Loading bookings..." />
          ) : error ? (
            <ErrorState error={error} onRetry={fetchBookings} />
          ) : bookings.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="barbell-outline"
                size={wp(64)}
                color={theme.colors.textSecondary}
                style={styles.emptyIcon}
              />
              <Text style={styles.emptyTitle}>No Bookings</Text>
              <Text style={styles.emptySubtitle}>
                Your sports bookings will appear here
              </Text>
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => setShowBookingModal(true)}>
                <Text style={styles.emptyButtonText}>Book First Slot</Text>
              </TouchableOpacity>
            </View>
          ) : (
            bookings.map((booking) => (
              <TouchableOpacity
                key={booking.id}
                style={styles.bookingCard}
                onPress={() => {
                  // Navigate to detail if needed
                }}>
                {/* Title and Status */}
                <View style={styles.bookingHeaderRow}>
                  <View style={styles.bookingTitleContainer}>
                    <Text style={styles.bookingTitle}>{booking.facility_name}</Text>
                    <Text style={styles.bookingId}>ID: REQ{booking.id?.toString().padStart(3, '0') || '000'}</Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(booking.status) },
                    ]}>
                    <Ionicons
                      name={getStatusIcon(booking.status)}
                      size={wp(14)}
                      color={theme.colors.white}
                      style={styles.statusIcon}
                    />
                    <Text style={styles.statusText}>
                      {booking.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                {/* Description */}
                <Text style={styles.bookingDescription} numberOfLines={2}>
                  {booking.facility_type} - {format(new Date(booking.booking_date), 'MMM dd, yyyy')} at {booking.start_time} - {booking.end_time}
                </Text>

                {/* Submitted Date */}
                <Text style={styles.bookingSubmittedDate}>
                  Submitted: {format(new Date(booking.created_at), 'MMM dd, yyyy')}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowBookingModal(true)}
        accessibilityRole="button"
        accessibilityLabel="Create new sports booking">
        <Ionicons name="add" size={wp(28)} color={theme.colors.black} />
      </TouchableOpacity>

      {/* Booking Modal */}
      <Modal
        visible={showBookingModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowBookingModal(false)}>
        <View style={styles.modalContainer}>
          <View style={[styles.modalHeader, { paddingTop: Math.max(insets.top, hp(20)) + hp(theme.spacing.lg) }]}>
            <Text style={styles.modalTitle}>New Booking</Text>
            <TouchableOpacity onPress={() => setShowBookingModal(false)}>
              <Ionicons name="close" size={wp(24)} color={theme.colors.black} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {/* Select Facility */}
            <Text style={styles.inputLabel}>Select Facility</Text>
            <View style={styles.facilitiesGrid}>
              {facilities.map((facility) => (
                <TouchableOpacity
                  key={facility.id}
                  style={[
                    styles.facilityCard,
                    selectedFacility?.id === facility.id && styles.facilityCardSelected,
                  ]}
                  onPress={() => setSelectedFacility(facility)}>
                  <Ionicons
                    name={getFacilityIcon(facility.type)}
                    size={32}
                    color={theme.colors.primary}
                  />
                  <Text style={styles.facilityCardName}>{facility.name}</Text>
                  <Text style={styles.facilityCardType}>{facility.type}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Select Date */}
            <Text style={styles.inputLabel}>Select Date</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.datesContainer}>
                {getAvailableDates().map((date, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.dateCard,
                      format(selectedDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd') &&
                        styles.dateCardSelected,
                    ]}
                    onPress={() => setSelectedDate(date)}>
                    <Text style={styles.dateDay}>{format(date, 'EEE')}</Text>
                    <Text style={styles.dateNumber}>{format(date, 'dd')}</Text>
                    <Text style={styles.dateMonth}>{format(date, 'MMM')}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* Select Time Slot */}
            <Text style={styles.inputLabel}>Select Time Slot (60 min)</Text>
            <View style={styles.timeSlotsGrid}>
              {generateTimeSlots().map((slot) => (
                <TouchableOpacity
                  key={slot.time}
                  style={[
                    styles.timeSlotCard,
                    selectedTimeSlot === slot.time && styles.timeSlotCardSelected,
                    !slot.available && styles.timeSlotCardUnavailable,
                  ]}
                  onPress={() => slot.available && setSelectedTimeSlot(slot.time)}
                  disabled={!slot.available}>
                  <Text
                    style={[
                      styles.timeSlotText,
                      selectedTimeSlot === slot.time && styles.timeSlotTextSelected,
                    ]}>
                    {slot.time}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleBookSlot}>
              <Text style={styles.confirmButtonText}>Confirm Booking</Text>
            </TouchableOpacity>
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
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.white,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
  },
  createButtonText: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
  newBookingButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  newBookingButtonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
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
  infoBanner: {
    backgroundColor: '#E3F2FD',
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.md,
    flexDirection: 'row',
    marginBottom: theme.spacing.lg,
  },
  infoIcon: {
    fontSize: theme.fontSize.xxl,
    marginRight: theme.spacing.sm,
  },
  infoContent: {
    flex: 1,
  },
  infoText: {
    fontSize: theme.fontSize.sm,
    color: '#1976D2',
    marginBottom: theme.spacing.xs,
  },
  section: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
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
  bookingCard: {
    backgroundColor: theme.colors.card,
    borderRadius: wp(theme.borderRadius.lg),
    padding: wp(theme.spacing.md),
    marginBottom: hp(theme.spacing.md),
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.small,
  },
  bookingHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: hp(theme.spacing.sm),
    gap: wp(theme.spacing.sm),
  },
  bookingTitleContainer: {
    flex: 1,
  },
  bookingTitle: {
    fontSize: rf(theme.fontSize.lg),
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: hp(theme.spacing.xs / 2),
  },
  bookingId: {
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
  bookingDescription: {
    fontSize: rf(theme.fontSize.md),
    color: theme.colors.textSecondary,
    marginBottom: hp(theme.spacing.sm),
    lineHeight: hp(20),
  },
  bookingSubmittedDate: {
    fontSize: rf(theme.fontSize.sm),
    color: theme.colors.textMuted,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  modalHeader: {
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: wp(theme.spacing.lg),
    borderBottomWidth: wp(1),
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: rf(theme.fontSize.xl),
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.black,
  },
  modalClose: {
    fontSize: rf(theme.fontSize.xxxl),
    color: theme.colors.black,
  },
  modalContent: {
    flex: 1,
    padding: wp(theme.spacing.lg),
  },
  inputLabel: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  facilitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  facilityCard: {
    width: '31%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.sm,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  facilityCardSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
    opacity: 0.8,
  },
  facilityCardIcon: {
    fontSize: theme.fontSize.xxxl,
    marginBottom: theme.spacing.sm,
  },
  facilityCardName: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  facilityCardType: {
    fontSize: theme.fontSize.xxs,
    color: theme.colors.textSecondary,
  },
  datesContainer: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  dateCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.sm,
    alignItems: 'center',
    minWidth: 70,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  dateCardSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  dateDay: {
    fontSize: rf(theme.fontSize.xs),
    color: theme.colors.textSecondary,
    marginBottom: hp(theme.spacing.xs),
  },
  dateNumber: {
    fontSize: rf(theme.fontSize.xxl),
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: hp(theme.spacing.xs),
  },
  dateMonth: {
    fontSize: rf(theme.fontSize.xs),
    color: theme.colors.textSecondary,
  },
  timeSlotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  timeSlotCard: {
    width: '22%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.sm,
    paddingVertical: theme.spacing.sm,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  timeSlotCardSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  timeSlotCardUnavailable: {
    backgroundColor: theme.colors.divider,
    opacity: 0.5,
  },
  timeSlotText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    color: theme.colors.text,
  },
  timeSlotTextSelected: {
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.black,
  },
  confirmButton: {
    backgroundColor: theme.colors.primary,
    padding: wp(theme.spacing.md),
    borderRadius: wp(theme.borderRadius.md),
    alignItems: 'center',
    marginTop: hp(theme.spacing.lg),
    marginBottom: hp(theme.spacing.lg),
  },
  confirmButtonText: {
    color: theme.colors.black,
    fontSize: rf(theme.fontSize.md),
    fontWeight: theme.fontWeight.semibold,
  },
  emptyButton: {
    marginTop: hp(theme.spacing.lg),
    backgroundColor: theme.colors.primary,
    paddingVertical: hp(theme.spacing.sm),
    paddingHorizontal: wp(theme.spacing.lg),
    borderRadius: wp(theme.borderRadius.sm),
  },
  emptyButtonText: {
    color: theme.colors.white,
    fontSize: rf(theme.fontSize.md),
    fontWeight: theme.fontWeight.semibold,
  },
});
