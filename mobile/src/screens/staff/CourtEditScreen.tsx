import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { APP_CONFIG } from '../../config/app.config';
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

interface TimeSlot {
  start: string;
  end: string;
  enabled: boolean;
}

export const CourtEditScreen = ({ navigation, route }: any) => {
  const { user } = useAuthStore();
  const routeFacility = route.params?.facility;
  const [facility, setFacility] = useState<SportsFacility | null>(routeFacility || null);
  const [loading, setLoading] = useState(!routeFacility);
  const [error, setError] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);

  // Mock data for frontend display
  const getMockFacility = (facilityId?: number): SportsFacility | null => {
    const mockFacilities: SportsFacility[] = [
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

    if (facility) {
      return facility;
    }

    if (facilityId) {
      return mockFacilities.find(f => f.id === facilityId) || mockFacilities[0];
    }

    return mockFacilities[0];
  };

  const generateTimeSlots = (facility: SportsFacility): TimeSlot[] => {
    if (!facility.open_time || !facility.close_time) {
      return [];
    }

    const slots: TimeSlot[] = [];
    const [openHour, openMin] = facility.open_time.split(':').map(Number);
    const [closeHour, closeMin] = facility.close_time.split(':').map(Number);

    let currentHour = openHour;
    let currentMin = openMin;

    while (currentHour < closeHour || (currentHour === closeHour && currentMin < closeMin)) {
      const startHour = currentHour.toString().padStart(2, '0');
      const startMin = currentMin.toString().padStart(2, '0');
      
      // Add 2 hours for each slot
      let endHour = currentHour + 2;
      let endMin = currentMin;
      
      if (endHour > closeHour || (endHour === closeHour && endMin > closeMin)) {
        // If slot would exceed closing time, adjust to closing time
        endHour = closeHour;
        endMin = closeMin;
      }

      const endHourStr = endHour.toString().padStart(2, '0');
      const endMinStr = endMin.toString().padStart(2, '0');

      slots.push({
        start: `${startHour}:${startMin}`,
        end: `${endHourStr}:${endMinStr}`,
        enabled: true, // Default to enabled
      });

      // Move to next slot
      currentHour += 2;
      if (currentHour >= 24) break;
    }

    return slots;
  };

  useEffect(() => {
    if (!facility && route.params?.facility) {
      setFacility(route.params.facility);
      setLoading(false);
    } else if (!facility) {
      const mockFacility = getMockFacility(route.params?.facilityId);
      if (mockFacility) {
        setFacility(mockFacility);
        setLoading(false);
      }
    }
  }, [route.params]);

  useEffect(() => {
    if (facility) {
      const slots = generateTimeSlots(facility);
      setTimeSlots(slots);
    }
  }, [facility]);

  const handleToggleActive = async (value: boolean) => {
    if (!facility) return;
    
    setFacility({ ...facility, is_active: value });
    
    // In real implementation, save to API
    // await apiService.put(`${APP_CONFIG.ENDPOINTS.SPORTS_FACILITIES}/${facility.id}`, {
    //   ...facility,
    //   is_active: value,
    // });
  };

  const handleToggleTimeSlot = (index: number) => {
    const updatedSlots = timeSlots.map((slot, i) =>
      i === index ? { ...slot, enabled: !slot.enabled } : slot
    );
    setTimeSlots(updatedSlots);
    
    // In real implementation, save to API
    // await apiService.put(`${APP_CONFIG.ENDPOINTS.SPORTS_FACILITIES}/${facility.id}/time-slots`, {
    //   time_slots: updatedSlots,
    // });
  };

  const handleSave = async () => {
    if (!facility) return;
    
    setSaving(true);
    try {
      // Simulate save delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // For mock data, just show success and go back
      // In real implementation, you would save to API here
      
      Alert.alert('Success', 'Court updated successfully', [
        { 
          text: 'OK', 
          onPress: () => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            }
          }
        },
      ]);
    } catch (err) {
      console.error('Failed to save:', err);
      Alert.alert('Error', 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const getLocationText = (): string => {
    if (facility?.hostel?.name) {
      return facility.hostel.name;
    }
    return 'Sports Complex, Level 1';
  };

  const getActiveSlotsCount = (): number => {
    return timeSlots.filter((slot) => slot.enabled).length;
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
        <Text style={styles.loadingText}>Loading court details...</Text>
      </View>
    );
  }

  if (error || !facility) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
          <Text style={styles.errorTitle}>Court not found</Text>
          <Text style={styles.errorText}>Unable to load court details</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          {/* Court Header */}
          <View style={styles.courtHeader}>
            <View style={styles.courtHeaderLeft}>
              <View style={styles.courtNameRow}>
                <View style={[styles.sportIconContainer, { backgroundColor: facility.is_active ? '#FEF3C7' : '#F3F4F6' }]}>
                  <Ionicons 
                    name={getSportIcon(facility.type)} 
                    size={24} 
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
                onValueChange={handleToggleActive}
                trackColor={{ false: '#E5E7EB', true: '#FCD34D' }}
                thumbColor={facility.is_active ? '#FFFFFF' : '#9CA3AF'}
                ios_backgroundColor="#E5E7EB"
              />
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
                <Text style={styles.infoLabel}>LOCATION</Text>
                <Text style={styles.infoText}>{getLocationText()}</Text>
              </View>
            </View>
            <View style={styles.infoItem}>
              <View style={styles.infoIconContainer}>
                <Ionicons name="time" size={18} color="#6B7280" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>ACTIVE SLOTS</Text>
                <Text style={styles.infoText}>{getActiveSlotsCount()} slots</Text>
              </View>
            </View>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Time Slots Section */}
          <View style={styles.timeSlotsSection}>
            <Text style={styles.timeSlotsTitle}>Time Slots</Text>
            <View style={styles.timeSlotsGrid}>
              {timeSlots.map((slot, index) => (
                <View key={index} style={styles.timeSlotCard}>
                  <Text style={styles.timeSlotText}>
                    {slot.start} - {slot.end}
                  </Text>
                  <Switch
                    value={slot.enabled}
                    onValueChange={() => handleToggleTimeSlot(index)}
                    trackColor={{ false: '#E5E7EB', true: '#FCD34D' }}
                    thumbColor={slot.enabled ? '#FFFFFF' : '#9CA3AF'}
                    ios_backgroundColor="#E5E7EB"
                  />
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}>
          {saving ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={20} color={colors.white} />
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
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
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  courtName: {
    fontSize: 24,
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
    alignItems: 'center',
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
    fontSize: 11,
    fontWeight: '600',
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
  timeSlotsSection: {
    marginTop: 8,
  },
  timeSlotsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  timeSlotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  timeSlotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    width: '47%',
    gap: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  timeSlotText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
  },
  footer: {
    backgroundColor: colors.white,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  saveButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
  },
});

