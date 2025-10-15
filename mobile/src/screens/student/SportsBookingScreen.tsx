import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Modal,
  Alert,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { APP_CONFIG } from '../../config/app.config';
import { format, addDays, addHours, isBefore, isAfter, differenceInMinutes } from 'date-fns';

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
  const { user } = useAuthStore();
  const [bookings, setBookings] = useState<SportsBooking[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);

  const fetchBookings = async () => {
    try {
      const response = await apiService.get<{ data: SportsBooking[] }>(
        `${APP_CONFIG.ENDPOINTS.SPORTS}/bookings`
      );
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      // Mock data
      setBookings([
        {
          id: 1,
          facility_name: 'Basketball Court 1',
          facility_type: 'Basketball',
          booking_date: format(addDays(new Date(), 1), 'yyyy-MM-dd'),
          start_time: '18:00',
          end_time: '19:00',
          status: 'upcoming',
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchFacilities = async () => {
    try {
      const response = await apiService.get<{ data: Facility[] }>(
        `${APP_CONFIG.ENDPOINTS.SPORTS}/facilities`
      );
      setFacilities(response.data);
    } catch (error) {
      console.error('Error fetching facilities:', error);
      // Mock data
      setFacilities([
        { id: 1, name: 'Basketball Court 1', type: 'Basketball', available: true },
        { id: 2, name: 'Basketball Court 2', type: 'Basketball', available: true },
        { id: 3, name: 'Tennis Court 1', type: 'Tennis', available: true },
        { id: 4, name: 'Badminton Court 1', type: 'Badminton', available: true },
        { id: 5, name: 'Football Ground', type: 'Football', available: true },
      ]);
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
        return '#4CAF50';
      case 'completed':
        return '#2196F3';
      case 'cancelled':
        return '#999';
      case 'no_show':
        return '#f44336';
      default:
        return '#999';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'upcoming':
        return '🟢';
      case 'completed':
        return '✅';
      case 'cancelled':
        return '❌';
      case 'no_show':
        return '⚠️';
      default:
        return '⚪';
    }
  };

  const getFacilityIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'basketball':
        return '🏀';
      case 'tennis':
        return '🎾';
      case 'badminton':
        return '🏸';
      case 'football':
        return '⚽';
      case 'cricket':
        return '🏏';
      default:
        return '🏃';
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sports Booking</Text>
        <TouchableOpacity
          style={styles.newBookingButton}
          onPress={() => setShowBookingModal(true)}
          disabled={hasActiveBooking()}>
          <Text style={styles.newBookingButtonText}>+ New</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <Text style={styles.infoIcon}>ℹ️</Text>
          <View style={styles.infoContent}>
            <Text style={styles.infoText}>
              • Booking hours: 06:00 - 22:00
            </Text>
            <Text style={styles.infoText}>
              • 60-minute slots
            </Text>
            <Text style={styles.infoText}>
              • 1 active booking allowed
            </Text>
            <Text style={styles.infoText}>
              • Cancel at least 1 hour before
            </Text>
          </View>
        </View>

        {/* My Bookings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Bookings</Text>
          {bookings.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🏃</Text>
              <Text style={styles.emptyTitle}>No Bookings</Text>
              <Text style={styles.emptySubtitle}>
                You haven't made any sports bookings yet
              </Text>
            </View>
          ) : (
            bookings.map((booking) => (
              <View key={booking.id} style={styles.bookingCard}>
                <View style={styles.bookingHeader}>
                  <View style={styles.facilityInfo}>
                    <Text style={styles.facilityIcon}>
                      {getFacilityIcon(booking.facility_type)}
                    </Text>
                    <View>
                      <Text style={styles.facilityName}>{booking.facility_name}</Text>
                      <Text style={styles.facilityType}>{booking.facility_type}</Text>
                    </View>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(booking.status) },
                    ]}>
                    <Text style={styles.statusIcon}>{getStatusIcon(booking.status)}</Text>
                    <Text style={styles.statusText}>
                      {booking.status.replace('_', ' ').toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View style={styles.bookingDetails}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>📅 Date:</Text>
                    <Text style={styles.detailValue}>
                      {format(new Date(booking.booking_date), 'MMMM dd, yyyy')}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>🕐 Time:</Text>
                    <Text style={styles.detailValue}>
                      {booking.start_time} - {booking.end_time}
                    </Text>
                  </View>
                </View>

                {booking.status === 'upcoming' && canCancelBooking(booking) && (
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => handleCancelBooking(booking.id)}>
                    <Text style={styles.cancelButtonText}>Cancel Booking</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Booking Modal */}
      <Modal
        visible={showBookingModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowBookingModal(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>New Booking</Text>
            <TouchableOpacity onPress={() => setShowBookingModal(false)}>
              <Text style={styles.modalClose}>✕</Text>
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
                  <Text style={styles.facilityCardIcon}>
                    {getFacilityIcon(facility.type)}
                  </Text>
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
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#4CAF50',
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  newBookingButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  newBookingButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  infoBanner: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    marginBottom: 20,
  },
  infoIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoText: {
    fontSize: 13,
    color: '#1976D2',
    marginBottom: 4,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  bookingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  facilityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  facilityIcon: {
    fontSize: 32,
  },
  facilityName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  facilityType: {
    fontSize: 12,
    color: '#666',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  statusIcon: {
    fontSize: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  bookingDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  cancelButton: {
    marginTop: 12,
    backgroundColor: '#f44336',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalClose: {
    fontSize: 28,
    color: '#666',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    marginTop: 16,
  },
  facilitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  facilityCard: {
    width: '31%',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  facilityCardSelected: {
    backgroundColor: '#E8F5E9',
    borderColor: '#4CAF50',
  },
  facilityCardIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  facilityCardName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  facilityCardType: {
    fontSize: 10,
    color: '#666',
  },
  datesContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  dateCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    minWidth: 70,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  dateCardSelected: {
    backgroundColor: '#E8F5E9',
    borderColor: '#4CAF50',
  },
  dateDay: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  dateNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  dateMonth: {
    fontSize: 12,
    color: '#666',
  },
  timeSlotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  timeSlotCard: {
    width: '22%',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  timeSlotCardSelected: {
    backgroundColor: '#E8F5E9',
    borderColor: '#4CAF50',
  },
  timeSlotCardUnavailable: {
    backgroundColor: '#f0f0f0',
    opacity: 0.5,
  },
  timeSlotText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  timeSlotTextSelected: {
    fontWeight: '600',
    color: '#4CAF50',
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
