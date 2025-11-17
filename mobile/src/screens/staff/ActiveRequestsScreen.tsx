import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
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

export const ActiveRequestsScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [bookings, setBookings] = useState<FacilityBooking[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);

  // Mock data for frontend display
  const getMockBookings = (): FacilityBooking[] => {
    return [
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
      {
        id: 3,
        start_at: new Date(2025, 8, 18, 14, 0).toISOString(),
        end_at: new Date(2025, 8, 18, 16, 0).toISOString(),
        status: 'active',
        purpose: 'Volleyball practice',
        participants: 12,
        facility: {
          id: 3,
          name: 'Court C',
          type: 'Volleyball',
          hostel: {
            id: 1,
            name: 'Sports Complex, Level 2',
          },
        },
        student: {
          id: 3,
          map_student_id: 'ST005',
          name: 'Sarah Johnson',
          room: {
            id: 3,
            number: '312',
            hostel: 'Hostel C',
          },
        },
      },
    ];
  };

  const fetchBookings = async () => {
    try {
      setError(null);
      // Use mock data for now
      const mockBookings = getMockBookings();
      setBookings(mockBookings);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
      const errorDetails = errorHandler.handleError(err);
      setError(errorDetails);
      setBookings([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBookings();
  };

  const handleBookingPress = (booking: FacilityBooking) => {
    navigation.navigate('BookingDetail', { booking });
  };

  const getSportIcon = (type: string): string => {
    const iconMap: { [key: string]: string } = {
      Basketball: 'basketball',
      Tennis: 'tennisball',
      Volleyball: 'football',
      Badminton: 'baseball',
      Cricket: 'baseball',
    };
    return iconMap[type] || 'basketball';
  };

  const getSportColor = (type: string): string => {
    const colorMap: { [key: string]: string } = {
      Basketball: '#F59E0B',
      Tennis: '#10B981',
      Volleyball: '#3B82F6',
      Badminton: '#8B5CF6',
      Cricket: '#EF4444',
    };
    return colorMap[type] || '#6B7280';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading requests...</Text>
      </View>
    );
  }

  if (error) {
    return <ErrorState error={error} onRetry={fetchBookings} />;
  }

  return (
    <View style={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Active Requests</Text>
            <Text style={styles.headerSubtitle}>
              {bookings.length} active booking{bookings.length !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}>
        {bookings.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="calendar-outline" size={64} color={colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No Active Requests</Text>
            <Text style={styles.emptySubtitle}>
              No active facility bookings found at the moment
            </Text>
          </View>
        ) : (
          bookings.map((booking) => {
            const sportColor = getSportColor(booking.facility.type);
            const startDate = new Date(booking.start_at);
            const endDate = new Date(booking.end_at);
            const dateStr = format(startDate, 'MMM dd, yyyy');
            const timeStr = `${format(startDate, 'HH:mm')} - ${format(endDate, 'HH:mm')}`;

            return (
              <TouchableOpacity
                key={booking.id}
                style={styles.bookingCard}
                onPress={() => handleBookingPress(booking)}
                activeOpacity={0.7}>
                {/* Card Header */}
                <View style={styles.cardHeader}>
                  <View style={styles.cardHeaderLeft}>
                    <View style={[styles.sportIconContainer, { backgroundColor: `${sportColor}15` }]}>
                      <Ionicons 
                        name={getSportIcon(booking.facility.type)} 
                        size={22} 
                        color={sportColor} 
                      />
                    </View>
                    <View style={styles.courtInfo}>
                      <View style={styles.courtNameRow}>
                        <View style={styles.statusDot} />
                        <Text style={styles.courtName}>{booking.facility.name}</Text>
                      </View>
                      <View style={[styles.sportBadge, { backgroundColor: `${sportColor}15` }]}>
                        <Text style={[styles.sportBadgeText, { color: sportColor }]}>
                          {booking.facility.type}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.chevronContainer}>
                    <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                  </View>
                </View>

                {/* Divider */}
                <View style={styles.divider} />

                {/* Booking Details */}
                <View style={styles.bookingDetails}>
                  <View style={styles.studentSection}>
                    <View style={styles.studentAvatar}>
                      <Ionicons name="person" size={18} color={colors.primary} />
                    </View>
                    <View style={styles.studentInfo}>
                      <Text style={styles.studentName}>{booking.student.name}</Text>
                      <Text style={styles.studentId}>
                        {booking.student.map_student_id || `ST${String(booking.student.id).padStart(3, '0')}`}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.timeSection}>
                    <View style={styles.timeItem}>
                      <Ionicons name="calendar-outline" size={16} color={colors.textMuted} />
                      <Text style={styles.timeText}>{dateStr}</Text>
                    </View>
                    <View style={styles.timeItem}>
                      <Ionicons name="time-outline" size={16} color={colors.textMuted} />
                      <Text style={styles.timeText}>{timeStr}</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 4,
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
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
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  bookingCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  sportIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  courtInfo: {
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
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  sportBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  sportBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  chevronContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 16,
  },
  bookingDetails: {
    gap: 16,
  },
  studentSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  studentAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  studentId: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '500',
  },
  timeSection: {
    flexDirection: 'row',
    gap: 16,
  },
  timeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  timeText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
});
