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
import { validateRequired, validateMinLength, validateDateRange, validateFutureDate, sanitizeText, sanitizePhone } from '../../utils/validation';

export const LeaveFormScreen = ({ navigation, route }: any) => {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    title: '',
    reason_for_leave: '',
    from_date: new Date(),
    to_date: new Date(),
    emergency_contact: '',
  });
  const [showFromDatePicker, setShowFromDatePicker] = useState(false);
  const [showToDatePicker, setShowToDatePicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    // Validate reason for leave
    const reasonValidation = validateRequired(formData.reason_for_leave, 'Reason for leave');
    if (!reasonValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', reasonValidation.error);
      return;
    }
    
    const minLengthValidation = validateMinLength(formData.reason_for_leave, 10, 'Reason for leave');
    if (!minLengthValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', minLengthValidation.error);
      return;
    }
    
    // Validate date range
    const dateRangeValidation = validateDateRange(formData.from_date, formData.to_date);
    if (!dateRangeValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', dateRangeValidation.error);
      return;
    }
    
    // Validate future dates
    const fromDateValidation = validateFutureDate(formData.from_date, 'From date');
    if (!fromDateValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', fromDateValidation.error);
      return;
    }
    
    // Validate emergency contact if provided
    if (formData.emergency_contact && formData.emergency_contact.trim()) {
      const phoneValidation = validatePhone(formData.emergency_contact);
      if (!phoneValidation.isValid) {
        hapticService.onError();
        Alert.alert('Validation Error', phoneValidation.error);
        return;
      }
    }

    setSubmitting(true);
    try {
      await apiService.post(APP_CONFIG.ENDPOINTS.LEAVES, {
        title: sanitizeText(formData.reason_for_leave),
        reason_for_leave: sanitizeText(formData.reason_for_leave),
        from_date: formData.from_date.toISOString().split('T')[0],
        to_date: formData.to_date.toISOString().split('T')[0],
        emergency_contact: formData.emergency_contact ? sanitizePhone(formData.emergency_contact) : null,
      });

      hapticService.onSuccess();
      Alert.alert('Success', 'Leave request submitted successfully', [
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
    // Get room number from user profile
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
        <Text style={styles.headerTitle}>Leave Request</Text>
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

        {/* Reason for Leave */}
        <View style={styles.section}>
          <Text style={styles.label}>Reason for Leave *</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Enter reason for leave"
            value={formData.reason_for_leave}
            onChangeText={(text) =>
              setFormData({ ...formData, reason_for_leave: text })
            }
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            accessibilityLabel="Reason for leave"
            accessibilityHint="Enter the reason for your leave request"
            accessibilityRole="text"
          />
        </View>

        {/* From Date */}
        <View style={styles.section}>
          <Text style={styles.label}>From Date *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowFromDatePicker(true)}
            accessibilityRole="button"
            accessibilityLabel={`From date: ${formData.from_date.toLocaleDateString()}`}
            accessibilityHint="Double tap to select from date">
            <Text style={styles.dateButtonText}>
              {formData.from_date.toLocaleDateString()}
            </Text>
            <Ionicons name="calendar-outline" size={20} color={theme.colors.primary} accessibilityRole="image" />
          </TouchableOpacity>
          {showFromDatePicker && (
            <DateTimePicker
              value={formData.from_date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                setShowFromDatePicker(Platform.OS === 'ios');
                if (selectedDate) {
                  setFormData({ ...formData, from_date: selectedDate });
                }
              }}
              minimumDate={new Date()}
            />
          )}
        </View>

        {/* To Date */}
        <View style={styles.section}>
          <Text style={styles.label}>To Date *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowToDatePicker(true)}
            accessibilityRole="button"
            accessibilityLabel={`To date: ${formData.to_date.toLocaleDateString()}`}
            accessibilityHint="Double tap to select to date">
            <Text style={styles.dateButtonText}>
              {formData.to_date.toLocaleDateString()}
            </Text>
            <Ionicons name="calendar-outline" size={20} color={theme.colors.primary} accessibilityRole="image" />
          </TouchableOpacity>
          {showToDatePicker && (
            <DateTimePicker
              value={formData.to_date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                setShowToDatePicker(Platform.OS === 'ios');
                if (selectedDate) {
                  setFormData({ ...formData, to_date: selectedDate });
                }
              }}
              minimumDate={formData.from_date}
            />
          )}
        </View>

        {/* Emergency Contact (Optional) */}
        <View style={styles.section}>
          <Text style={styles.label}>Emergency Contact (Optional)</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Enter emergency contact number"
            value={formData.emergency_contact}
            onChangeText={(text) =>
              setFormData({ ...formData, emergency_contact: text })
            }
            keyboardType="phone-pad"
            accessibilityLabel="Emergency contact"
            accessibilityHint="Enter emergency contact phone number (optional)"
            accessibilityRole="text"
          />
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.closeButtonBottom}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Close"
            accessibilityHint="Double tap to cancel and go back">
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
            accessibilityRole="button"
            accessibilityLabel={submitting ? 'Submitting request' : 'Submit leave request'}
            accessibilityHint="Double tap to submit your leave request"
            accessibilityState={{ disabled: submitting }}>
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

