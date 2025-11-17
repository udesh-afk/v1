import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors } from '../../theme/colors';
import { errorHandler } from '../../utils/errorHandler';
import { ErrorState } from '../../components/shared/ErrorState';

interface SportsFacility {
  id: number;
  name: string;
  type: string;
  is_active: boolean;
  open_time?: string;
  close_time?: string;
  capacity: number;
  description?: string;
  hostel?: {
    id: number;
    name: string;
    code: string;
  };
}

export const ListsOfCourtsScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [facilities, setFacilities] = useState<SportsFacility[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const [updatingFacility, setUpdatingFacility] = useState<number | null>(null);

  // Mock data for frontend display
  const getMockFacilities = (): SportsFacility[] => {
    return [
      {
        id: 1,
        name: 'Court A',
        type: 'Basketball',
        is_active: true,
        open_time: '08:00',
        close_time: '20:00',
        capacity: 20,
        description: 'Indoor basketball court',
        hostel: {
          id: 1,
          name: 'Sports Complex, Level 1',
          code: 'SC1',
        },
      },
      {
        id: 2,
        name: 'Court B',
        type: 'Tennis',
        is_active: true,
        open_time: '08:00',
        close_time: '20:00',
        capacity: 4,
        description: 'Outdoor tennis court',
        hostel: {
          id: 1,
          name: 'Sports Complex, Level 1',
          code: 'SC1',
        },
      },
      {
        id: 3,
        name: 'Court C',
        type: 'Volleyball',
        is_active: true,
        open_time: '09:00',
        close_time: '18:00',
        capacity: 12,
        description: 'Indoor volleyball court',
        hostel: {
          id: 2,
          name: 'Sports Complex, Level 2',
          code: 'SC2',
        },
      },
    ];
  };

  const fetchFacilities = async () => {
    try {
      setError(null);
      // Use mock data for now
      const mockFacilities = getMockFacilities();
      setFacilities(mockFacilities);
      
      // Simulate API delay
      await new Promise<void>(resolve => setTimeout(() => resolve(), 500));
    } catch (err) {
      console.error('Failed to fetch facilities:', err);
      const errorDetails = errorHandler.handleError(err);
      setError(errorDetails);
      setFacilities([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchFacilities();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchFacilities();
  };

  const generateTimeSlots = (facility: SportsFacility): number => {
    if (!facility.open_time || !facility.close_time) {
      return 0;
    }

    const [openHour] = facility.open_time.split(':').map(Number);
    const [closeHour] = facility.close_time.split(':').map(Number);
    
    // Calculate number of 2-hour slots
    const hours = closeHour - openHour;
    return Math.floor(hours / 2);
  };

  const handleToggleActive = async (facility: SportsFacility) => {
    setUpdatingFacility(facility.id);
    try {
      // For mock data, just update locally
      setFacilities((prev) =>
        prev.map((f) =>
          f.id === facility.id ? { ...f, is_active: !f.is_active } : f
        )
      );
      
      // Simulate API delay
      await new Promise<void>(resolve => setTimeout(() => resolve(), 300));
    } catch (err) {
      console.error('Failed to update facility:', err);
      Alert.alert('Error', 'Failed to update facility status');
      // Revert on error
      setFacilities((prev) =>
        prev.map((f) =>
          f.id === facility.id ? { ...f, is_active: facility.is_active } : f
        )
      );
    } finally {
      setUpdatingFacility(null);
    }
  };

  const handleEdit = (facility: SportsFacility) => {
    if (navigation && navigation.navigate) {
      navigation.navigate('CourtEdit', { facility });
    } else {
      console.error('Navigation not available');
      Alert.alert('Error', 'Navigation not available');
    }
  };

  const handleDelete = (facility: SportsFacility) => {
    Alert.alert(
      'Delete Court',
      `Are you sure you want to delete ${facility.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // For mock data, just remove locally
              setFacilities((prev) => prev.filter((f) => f.id !== facility.id));
            } catch (err) {
              console.error('Failed to delete facility:', err);
              Alert.alert('Error', 'Failed to delete facility');
            }
          },
        },
      ]
    );
  };

  const getActiveSlotsCount = (facility: SportsFacility): number => {
    return generateTimeSlots(facility);
  };

  const getLocationText = (facility: SportsFacility): string => {
    if (facility.hostel) {
      return facility.hostel.name;
    }
    return 'Sports Complex, Level 1'; // Default location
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading courts...</Text>
      </View>
    );
  }

  if (error) {
    return <ErrorState error={error} onRetry={fetchFacilities} />;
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
            <Text style={styles.headerTitle}>Sports Courts</Text>
            <Text style={styles.headerSubtitle}>
              {facilities.length} court{facilities.length !== 1 ? 's' : ''} available
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}>
        {facilities.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="basketball-outline" size={64} color={colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No Courts Found</Text>
            <Text style={styles.emptySubtitle}>No sports facilities available at the moment</Text>
          </View>
        ) : (
          facilities.map((facility) => {
            const activeSlotsCount = getActiveSlotsCount(facility);

            return (
              <View key={facility.id} style={styles.courtCard}>
                {/* Court Header */}
                <View style={styles.courtHeader}>
                  <View style={styles.courtHeaderLeft}>
                    <View style={styles.courtNameRow}>
                      <View style={[styles.sportIconContainer, { backgroundColor: facility.is_active ? '#FEF3C7' : '#F3F4F6' }]}>
                        <Ionicons 
                          name={getSportIcon(facility.type)} 
                          size={20} 
                          color={facility.is_active ? '#F59E0B' : colors.textMuted} 
                        />
                      </View>
                      <Text style={styles.courtName}>{facility.name}</Text>
                    </View>
                    <View style={styles.badgeContainer}>
                      <View style={styles.sportBadge}>
                        <Text style={styles.sportBadgeText}>{facility.type}</Text>
                      </View>
                      {facility.is_active && (
                        <View style={styles.statusBadge}>
                          <View style={styles.statusDot} />
                          <Text style={styles.statusBadgeText}>Active</Text>
                        </View>
                      )}
                    </View>
                  </View>
                  <View style={styles.courtHeaderRight}>
                    <Switch
                      value={facility.is_active}
                      onValueChange={() => handleToggleActive(facility)}
                      disabled={updatingFacility === facility.id}
                      trackColor={{ false: '#E5E7EB', true: '#FCD34D' }}
                      thumbColor={facility.is_active ? '#FFFFFF' : '#9CA3AF'}
                      ios_backgroundColor="#E5E7EB"
                    />
                    <TouchableOpacity
                      style={styles.iconButton}
                      onPress={() => handleEdit(facility)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                      <View style={styles.iconButtonContainer}>
                        <Ionicons name="pencil" size={18} color={colors.primary} />
                      </View>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.iconButton}
                      onPress={() => handleDelete(facility)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                      <View style={[styles.iconButtonContainer, styles.deleteButton]}>
                        <Ionicons name="trash" size={18} color={colors.error} />
                      </View>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Divider */}
                <View style={styles.divider} />

                {/* Court Info */}
                <View style={styles.courtInfo}>
                  <View style={styles.infoItem}>
                    <View style={styles.infoIconContainer}>
                      <Ionicons name="location" size={18} color="#6B7280" />
                    </View>
                    <View style={styles.infoContent}>
                      <Text style={styles.infoLabel}>Location</Text>
                      <Text style={styles.infoText}>{getLocationText(facility)}</Text>
                    </View>
                  </View>
                  <View style={styles.infoItem}>
                    <View style={styles.infoIconContainer}>
                      <Ionicons name="time" size={18} color="#6B7280" />
                    </View>
                    <View style={styles.infoContent}>
                      <Text style={styles.infoLabel}>Active Slots</Text>
                      <Text style={styles.infoText}>{activeSlotsCount} slots</Text>
                    </View>
                  </View>
                </View>
              </View>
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
  courtCard: {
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
  courtHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  courtHeaderLeft: {
    flex: 1,
  },
  courtNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  sportIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  courtName: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  sportBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  sportBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4B5563',
  },
  statusBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16A34A',
  },
  statusBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#16A34A',
  },
  courtHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    padding: 4,
  },
  iconButtonContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#FEE2E2',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 16,
  },
  courtInfo: {
    flexDirection: 'row',
    gap: 20,
  },
  infoItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textMuted,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});
