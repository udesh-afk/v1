import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { APP_CONFIG } from '../../config/app.config';
import { GuestEntryGuest } from '../../types';
import { theme } from '../../theme/theme';
import { errorHandler } from '../../utils/errorHandler';
import { hapticService } from '../../services/haptic.service';
import { validateRequired, validatePhone, validateTimeRange, validateFutureDate, validateIDNumber, sanitizeText, sanitizePhone, sanitizeIDNumber } from '../../utils/validation';

export const GuestEntryFormScreen = ({ navigation, route }: any) => {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    guests: [
      { name: '', phone: '', relationship: '', id_type: 'aadhar_card' as const, id_number: '' },
    ] as GuestEntryGuest[],
    primary_contact_mobile: '',
    visit_date: new Date(),
    check_in_time: new Date(),
    check_out_time: new Date(),
    purpose_to_visit: '',
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showCheckInTimePicker, setShowCheckInTimePicker] = useState(false);
  const [showCheckOutTimePicker, setShowCheckOutTimePicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const idTypes = [
    { value: 'aadhar_card', label: 'Aadhar Card' },
    { value: 'driving_license', label: 'Driving License' },
    { value: 'passport', label: 'Passport' },
    { value: 'voter_id', label: 'Voter ID' },
  ];

  const relationships = ['Father', 'Mother', 'Brother', 'Sister', 'Uncle', 'Aunt', 'Other'];

  const addGuest = () => {
    if (formData.guests.length >= 4) {
      Alert.alert('Limit Reached', 'Maximum 4 guests allowed');
      return;
    }
    setFormData({
      ...formData,
      guests: [
        ...formData.guests,
        { name: '', phone: '', relationship: '', id_type: 'aadhar_card', id_number: '' },
      ],
    });
  };

  const removeGuest = (index: number) => {
    if (formData.guests.length > 1) {
      const newGuests = formData.guests.filter((_, i) => i !== index);
      setFormData({ ...formData, guests: newGuests });
    }
  };

  const updateGuest = (index: number, field: keyof GuestEntryGuest, value: string) => {
    const newGuests = [...formData.guests];
    newGuests[index] = { ...newGuests[index], [field]: value };
    setFormData({ ...formData, guests: newGuests });
  };

  const handleSubmit = async () => {
    // Validate primary contact mobile
    const phoneValidation = validatePhone(formData.primary_contact_mobile);
    if (!phoneValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', phoneValidation.error);
      return;
    }
    
    // Validate guests
    for (let i = 0; i < formData.guests.length; i++) {
      const guest = formData.guests[i];
      
      const nameValidation = validateRequired(guest.name, `Guest ${i + 1} name`);
      if (!nameValidation.isValid) {
        hapticService.onError();
        Alert.alert('Validation Error', nameValidation.error);
        return;
      }
      
      const relationshipValidation = validateRequired(guest.relationship, `Guest ${i + 1} relationship`);
      if (!relationshipValidation.isValid) {
        hapticService.onError();
        Alert.alert('Validation Error', relationshipValidation.error);
        return;
      }
      
      const idValidation = validateIDNumber(guest.id_type, guest.id_number);
      if (!idValidation.isValid) {
        hapticService.onError();
        Alert.alert('Validation Error', idValidation.error);
        return;
      }
    }
    
    // Validate purpose to visit
    const purposeValidation = validateRequired(formData.purpose_to_visit, 'Purpose to visit');
    if (!purposeValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', purposeValidation.error);
      return;
    }
    
    // Validate visit date
    const dateValidation = validateFutureDate(formData.visit_date, 'Visit date');
    if (!dateValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', dateValidation.error);
      return;
    }
    
    // Validate time range
    const timeValidation = validateTimeRange(formData.check_in_time, formData.check_out_time);
    if (!timeValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', timeValidation.error);
      return;
    }

    setSubmitting(true);
    try {
      await apiService.post(APP_CONFIG.ENDPOINTS.GUEST_ENTRIES, {
        guests: formData.guests.map(guest => ({
          ...guest,
          name: sanitizeText(guest.name),
          id_number: sanitizeIDNumber(guest.id_number),
          phone: guest.phone ? sanitizePhone(guest.phone) : '',
        })),
        primary_contact_mobile: sanitizePhone(formData.primary_contact_mobile),
        visit_date: formData.visit_date.toISOString().split('T')[0],
        check_in_time: `${formData.check_in_time.getHours().toString().padStart(2, '0')}:${formData.check_in_time.getMinutes().toString().padStart(2, '0')}`,
        check_out_time: `${formData.check_out_time.getHours().toString().padStart(2, '0')}:${formData.check_out_time.getMinutes().toString().padStart(2, '0')}`,
        purpose_to_visit: sanitizeText(formData.purpose_to_visit),
      });

      hapticService.onSuccess();
      Alert.alert('Success', 'Guest entry request submitted successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      hapticService.onError();
      const errorDetails = errorHandler.handleError(err);
      Alert.alert('Error', errorDetails.message);
    } finally {
      setSubmitting(false);
    }
  };

  const getRoomNumber = () => {
    return user?.student_uid ? `Room: ${user.student_uid}` : 'Room: N/A';
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color={theme.colors.black} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Guest Entry Request</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Name and Room Number (default) */}
        <View style={styles.section}>
          <Text style={styles.label}>Name and Room Number</Text>
          <Text style={styles.defaultValue}>
            {user?.name || 'Student'} - {getRoomNumber()}
          </Text>
        </View>

        {/* Guests (up to 4) */}
        <View style={styles.section}>
          <View style={styles.guestHeader}>
            <Text style={styles.label}>Guest Name * (up to 4 guests)</Text>
            {formData.guests.length < 4 && (
              <TouchableOpacity style={styles.addGuestButton} onPress={addGuest}>
                <Ionicons name="add" size={20} color={theme.colors.primary} />
                <Text style={styles.addGuestText}>Add Guest</Text>
              </TouchableOpacity>
            )}
          </View>

          {formData.guests.map((guest, index) => (
            <View key={index} style={styles.guestCard}>
              <View style={styles.guestCardHeader}>
                <Text style={styles.guestNumber}>Guest {index + 1}</Text>
                {formData.guests.length > 1 && (
                  <TouchableOpacity onPress={() => removeGuest(index)}>
                    <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
                  </TouchableOpacity>
                )}
              </View>

              <TextInput
                style={styles.textInput}
                placeholder="Guest Name *"
                value={guest.name}
                onChangeText={(text) => updateGuest(index, 'name', text)}
              />

              <View style={styles.dropdownContainer}>
                <Text style={styles.dropdownLabel}>Relationship with Student *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {relationships.map((rel) => (
                    <TouchableOpacity
                      key={rel}
                      style={[
                        styles.dropdownOption,
                        guest.relationship === rel && styles.dropdownOptionSelected,
                      ]}
                      onPress={() => updateGuest(index, 'relationship', rel)}>
                      <Text
                        style={[
                          styles.dropdownOptionText,
                          guest.relationship === rel && styles.dropdownOptionTextSelected,
                        ]}>
                        {rel}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <TextInput
                style={styles.textInput}
                placeholder="Phone (Optional)"
                value={guest.phone}
                onChangeText={(text) => updateGuest(index, 'phone', text)}
                keyboardType="phone-pad"
              />

              <View style={styles.dropdownContainer}>
                <Text style={styles.dropdownLabel}>Guest ID Proof Type *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {idTypes.map((type) => (
                    <TouchableOpacity
                      key={type.value}
                      style={[
                        styles.dropdownOption,
                        guest.id_type === type.value && styles.dropdownOptionSelected,
                      ]}
                      onPress={() => updateGuest(index, 'id_type', type.value)}>
                      <Text
                        style={[
                          styles.dropdownOptionText,
                          guest.id_type === type.value && styles.dropdownOptionTextSelected,
                        ]}>
                        {type.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <TextInput
                style={styles.textInput}
                placeholder="Guest ID Number *"
                value={guest.id_number}
                onChangeText={(text) => updateGuest(index, 'id_number', text)}
              />
            </View>
          ))}
        </View>

        {/* Primary Contact Mobile Number */}
        <View style={styles.section}>
          <Text style={styles.label}>Primary Contact Mobile Number *</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Enter primary contact mobile number"
            value={formData.primary_contact_mobile}
            onChangeText={(text) =>
              setFormData({ ...formData, primary_contact_mobile: text })
            }
            keyboardType="phone-pad"
          />
        </View>

        {/* Visit Date */}
        <View style={styles.section}>
          <Text style={styles.label}>Visit Date *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}>
            <Text style={styles.dateButtonText}>
              {formData.visit_date.toLocaleDateString()}
            </Text>
            <Ionicons name="calendar-outline" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={formData.visit_date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                setShowDatePicker(Platform.OS === 'ios');
                if (selectedDate) {
                  setFormData({ ...formData, visit_date: selectedDate });
                }
              }}
              minimumDate={new Date()}
            />
          )}
        </View>

        {/* Check-in Time */}
        <View style={styles.section}>
          <Text style={styles.label}>Check-in Time *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowCheckInTimePicker(true)}>
            <Text style={styles.dateButtonText}>
              {formData.check_in_time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
            <Ionicons name="time-outline" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
          {showCheckInTimePicker && (
            <DateTimePicker
              value={formData.check_in_time}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedTime) => {
                setShowCheckInTimePicker(Platform.OS === 'ios');
                if (selectedTime) {
                  setFormData({ ...formData, check_in_time: selectedTime });
                }
              }}
            />
          )}
        </View>

        {/* Check-out Time */}
        <View style={styles.section}>
          <Text style={styles.label}>Check-out Time *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowCheckOutTimePicker(true)}>
            <Text style={styles.dateButtonText}>
              {formData.check_out_time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
            <Ionicons name="time-outline" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
          {showCheckOutTimePicker && (
            <DateTimePicker
              value={formData.check_out_time}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedTime) => {
                setShowCheckOutTimePicker(Platform.OS === 'ios');
                if (selectedTime) {
                  setFormData({ ...formData, check_out_time: selectedTime });
                }
              }}
            />
          )}
        </View>

        {/* Purpose to Visit */}
        <View style={styles.section}>
          <Text style={styles.label}>Purpose to Visit *</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Enter purpose of visit"
            value={formData.purpose_to_visit}
            onChangeText={(text) =>
              setFormData({ ...formData, purpose_to_visit: text })
            }
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.closeButtonBottom}
            onPress={() => navigation.goBack()}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={submitting}>
            <Text style={styles.submitButtonText}>
              {submitting ? 'Submitting...' : 'Submit'}
            </Text>
          </TouchableOpacity>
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
    color: theme.colors.black, // Black text on yellow header
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
  },
  content: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  section: {
    marginBottom: theme.spacing.lg,
  },
  label: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  defaultValue: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
  },
  textInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    backgroundColor: theme.colors.white,
    marginBottom: theme.spacing.sm,
  },
  textArea: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    backgroundColor: theme.colors.white,
    minHeight: 80,
  },
  dateButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.white,
  },
  dateButtonText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
  },
  guestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  addGuestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  addGuestText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.medium,
  },
  guestCard: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  guestCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  guestNumber: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  dropdownContainer: {
    marginBottom: theme.spacing.sm,
  },
  dropdownLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.xs,
  },
  dropdownOption: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.white,
    marginRight: theme.spacing.sm,
  },
  dropdownOptionSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  dropdownOptionText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeight.medium,
  },
  dropdownOptionTextSelected: {
    color: theme.colors.white,
    fontWeight: theme.fontWeight.semibold,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
  },
  closeButtonBottom: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    fontWeight: theme.fontWeight.semibold,
  },
  submitButton: {
    flex: 1,
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
});

