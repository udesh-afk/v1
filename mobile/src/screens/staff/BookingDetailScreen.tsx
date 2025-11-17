import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { APP_CONFIG } from '../../config/app.config';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors } from '../../theme/colors';
import { errorHandler } from '../../utils/errorHandler';
import { ErrorState } from '../../components/shared/ErrorState';
import { format } from 'date-fns';

interface FacilityBooking {
  id: number;
  start_at: string;
  end_at: string;
  status: string;
  purpose?: string;
  participants?: number;
  notes?: string;
  facility: {
    id: number;
    name: string;
    type: string;
    hostel?: {
      id: number;
      name: string;
    };
  };
  student: {
    id: number;
    map_student_id?: string;
    name: string;
    room?: {
      id: number;
      number: string;
      hostel?: string;
    };
  };
}

export const BookingDetailScreen = ({ navigation, route }: any) => {
  const { user } = useAuthStore();
  const [booking, setBooking] = useState<FacilityBooking | null>(route.params?.booking || null);
  const [loading, setLoading] = useState(!booking);
  const [error, setError] = useState<any>(null);

  // Mock data for frontend display
  const getMockBooking = (bookingId?: number): FacilityBooking | null => {
    const mockBookings: FacilityBooking[] = [
      {
        id: 1,
        start_at: new Date(2025, 8, 16, 10, 0).toISOString(),
        end_at: new Date(2025, 8, 16, 12, 0).toISOString(),
        status: 'active',
        purpose: 'Basketball practice',
        participants: 8,
        facility: {
          id: 1,
          name: 'Court A',
          type: 'Basketball',
          hostel: {
            id: 1,
            name: 'Sports Complex, Level 1',
          },
        },
        student: {
          id: 1,
          map_student_id: 'ST001',
          name: 'John Smith',
          room: {
            id: 1,
            number: '101',
            hostel: 'Hostel A',
          },
        },
      },
      {
        id: 2,
        start_at: new Date(2025, 8, 17, 8, 0).toISOString(),
        end_at: new Date(2025, 8, 17, 10, 0).toISOString(),
        status: 'active',
        purpose: 'Tennis match',
        participants: 2,
        facility: {
          id: 2,
          name: 'Court B',
          type: 'Tennis',
          hostel: {
            id: 1,
            name: 'Sports Complex, Level 1',
          },
        },
        student: {
          id: 2,
          map_student_id: 'ST003',
          name: 'Mike Chen',
          room: {
            id: 2,
            number: '205',
            hostel: 'Hostel B',
          },
        },
      },
    ];

    if (booking) {
      return booking;
    }

    if (bookingId) {
      return mockBookings.find(b => b.id === bookingId) || mockBookings[0];
    }

    return mockBookings[0];
  };

  const fetchBooking = async (bookingId: number) => {
    try {
      setError(null);
      // Use mock data for now
      const mockBooking = getMockBooking(bookingId);
      if (mockBooking) {
        setBooking(mockBooking);
      }
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));
    } catch (err) {
      console.error('Failed to fetch booking:', err);
      const errorDetails = errorHandler.handleError(err);
      setError(errorDetails);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!booking && route.params?.bookingId) {
      fetchBooking(route.params.bookingId);
    } else if (!booking) {
      // If no booking passed, use mock data
      const mockBooking = getMockBooking();
      if (mockBooking) {
        setBooking(mockBooking);
        setLoading(false);
      }
    }
  }, []);

  const getLocationText = (): string => {
    if (booking?.facility?.hostel?.name) {
      return booking.facility.hostel.name;
    }
    return 'Sports Complex, Level 1';
  };

  const getStudentId = (): string => {
    if (booking?.student?.map_student_id) {
      return `# ${booking.student.map_student_id}`;
    }
    return `# ST${String(booking?.student?.id || '').padStart(3, '0')}`;
  };

  const getTeamSize = (): string => {
    const participants = booking?.participants || 1;
    return `${participants} person${participants !== 1 ? 's' : ''}`;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading booking details...</Text>
      </View>
    );
  }

  if (error || !booking) {
    return <ErrorState error={error || { message: 'Booking not found' }} onRetry={() => booking && fetchBooking(booking.id)} />;
  }

  const startDate = new Date(booking.start_at);
  const endDate = new Date(booking.end_at);
  const dateStr = format(startDate, 'MMM dd, yyyy');
  const timeStr = `${format(startDate, 'HH:mm')}-${format(endDate, 'HH:mm')}`;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <View style={styles.headerTitleRow}>
              <View style={styles.statusDotHeader} />
              <Text style={styles.headerTitle}>{booking.facility.name}</Text>
            </View>
          </View>
          <View style={styles.sportBadgeHeader}>
            <Text style={styles.sportBadgeHeaderText}>{booking.facility.type}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>

          {/* User Information Section */}
          <View style={styles.userInfoSection}>
            <View style={styles.userInfoRow}>
              <Ionicons name="person" size={20} color="#F59E0B" />
              <Text style={styles.userName}>{booking.student.name}</Text>
            </View>
            <View style={styles.userInfoRow}>
              <Ionicons name="hash-outline" size={16} color={colors.textMuted} />
              <Text style={styles.userId}>{getStudentId()}</Text>
            </View>
          </View>

          {/* Booking Details Grid */}
          <View style={styles.detailsGrid}>
            {/* Row 1 */}
            <View style={styles.detailItem}>
              <Ionicons name="calendar-outline" size={24} color="#F59E0B" />
              <Text style={styles.detailLabel}>Date</Text>
              <Text style={styles.detailValue}>{dateStr}</Text>
            </View>

            <View style={styles.detailItem}>
              <Ionicons name="time-outline" size={24} color="#F59E0B" />
              <Text style={styles.detailLabel}>Time</Text>
              <Text style={styles.detailValue}>{timeStr}</Text>
            </View>

            {/* Row 2 */}
            <View style={styles.detailItem}>
              <Ionicons name="people-outline" size={24} color="#F59E0B" />
              <Text style={styles.detailLabel}>Team Size</Text>
              <Text style={styles.detailValue}>{getTeamSize()}</Text>
            </View>

            <View style={styles.detailItem}>
              <Ionicons name="location-outline" size={24} color="#F59E0B" />
              <Text style={styles.detailLabel}>Location</Text>
              <Text style={styles.detailValue}>{getLocationText()}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: '#0A1A3A',
    paddingHorizontal: 24,
    paddingTop: 50,
    paddingBottom: 24,
    alignItems: 'center',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDotHeader: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#16A34A',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.white,
    lineHeight: 32,
  },
  sportBadgeHeader: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  sportBadgeHeaderText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  courtHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  courtHeaderLeft: {
    flex: 1,
  },
  courtNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#16A34A',
  },
  courtName: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  sportBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  sportBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  userInfoSection: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  userId: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  detailItem: {
    width: '47%',
    alignItems: 'flex-start',
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textMuted,
    marginTop: 8,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});

