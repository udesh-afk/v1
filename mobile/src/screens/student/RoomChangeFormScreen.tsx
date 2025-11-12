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
import { theme } from '../../theme/theme';
import { errorHandler } from '../../utils/errorHandler';
import { hapticService } from '../../services/haptic.service';
import { validateRequired, validateMinLength, validateFutureDate, sanitizeText } from '../../utils/validation';

export const RoomChangeFormScreen = ({ navigation, route }: any) => {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    description: '',
    preferred_room_number: '',
    preferred_floor: '',
    sharing_preference: '' as 'single' | 'double' | 'triple' | 'quad' | '',
    date_required: new Date() as Date | null,
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const sharingOptions = [
    { value: 'single', label: 'Single' },
    { value: 'double', label: 'Double' },
    { value: 'triple', label: 'Triple' },
    { value: 'quad', label: 'Quad' },
  ];

  const handleSubmit = async () => {
    // Validate description
    const descriptionValidation = validateRequired(formData.description, 'Description');
    if (!descriptionValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', descriptionValidation.error);
      return;
    }
    
    const minLengthValidation = validateMinLength(formData.description, 20, 'Description');
    if (!minLengthValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', minLengthValidation.error);
      return;
    }
    
    // Validate date if provided
    if (formData.date_required) {
      const dateValidation = validateFutureDate(formData.date_required, 'Date required');
      if (!dateValidation.isValid) {
        hapticService.onError();
        Alert.alert('Validation Error', dateValidation.error);
        return;
      }
    }

    setSubmitting(true);
    try {
      await apiService.post(APP_CONFIG.ENDPOINTS.ROOM_CHANGES, {
        description: sanitizeText(formData.description),
        preferred_room_number: formData.preferred_room_number ? sanitizeText(formData.preferred_room_number) : null,
        preferred_floor: formData.preferred_floor ? sanitizeText(formData.preferred_floor) : null,
        sharing_preference: formData.sharing_preference || null,
        date_required: formData.date_required ? formData.date_required.toISOString().split('T')[0] : null,
      });

      hapticService.onSuccess();
      Alert.alert('Success', 'Room change request submitted successfully', [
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
        <Text style={styles.headerTitle}>Room Change Request</Text>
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

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Enter reason for room change"
            value={formData.description}
            onChangeText={(text) =>
              setFormData({ ...formData, description: text })
            }
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Preferred Room Number (Optional) */}
        <View style={styles.section}>
          <Text style={styles.label}>Preferred Room Number (Optional)</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Enter preferred room number"
            value={formData.preferred_room_number}
            onChangeText={(text) =>
              setFormData({ ...formData, preferred_room_number: text })
            }
          />
        </View>

        {/* Preferred Floor (Optional) */}
        <View style={styles.section}>
          <Text style={styles.label}>Preferred Floor (Optional)</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Enter preferred floor"
            value={formData.preferred_floor}
            onChangeText={(text) =>
              setFormData({ ...formData, preferred_floor: text })
            }
          />
        </View>

        {/* Sharing Preference (Optional) */}
        <View style={styles.section}>
          <Text style={styles.label}>Sharing Preference (Optional)</Text>
          <View style={styles.optionsContainer}>
            {sharingOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.optionButton,
                  formData.sharing_preference === option.value && styles.optionButtonSelected,
                ]}
                onPress={() =>
                  setFormData({ ...formData, sharing_preference: option.value as any })
                }>
                <Text
                  style={[
                    styles.optionText,
                    formData.sharing_preference === option.value && styles.optionTextSelected,
                  ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Date Required (Optional) */}
        <View style={styles.section}>
          <Text style={styles.label}>Date Required (Optional)</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}>
            <Text style={styles.dateButtonText}>
              {formData.date_required
                ? formData.date_required.toLocaleDateString()
                : 'Select date'}
            </Text>
            <Ionicons name="calendar-outline" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={formData.date_required || new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                setShowDatePicker(Platform.OS === 'ios');
                if (selectedDate) {
                  setFormData({ ...formData, date_required: selectedDate });
                }
              }}
              minimumDate={new Date()}
            />
          )}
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
              {submitting ? 'Submitting...' : 'Submit Request'}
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
  },
  textArea: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    backgroundColor: theme.colors.white,
    minHeight: 100,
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
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  optionButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.white,
  },
  optionButtonSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  optionText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeight.medium,
  },
  optionTextSelected: {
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

