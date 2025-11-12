import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { APP_CONFIG } from '../../config/app.config';
import { theme } from '../../theme/theme';
import { errorHandler } from '../../utils/errorHandler';
import { hapticService } from '../../services/haptic.service';
import { validateRequired, validateMinLength, sanitizeText } from '../../utils/validation';

export const SickLeaveFormScreen = ({ navigation, route }: any) => {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    illness: '',
    illness_details: '',
    need_medical_attention: false,
    contact_parents: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    // Validate illness
    const illnessValidation = validateRequired(formData.illness, 'Illness');
    if (!illnessValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', illnessValidation.error);
      return;
    }
    
    // Validate illness details
    const detailsValidation = validateRequired(formData.illness_details, 'Illness details');
    if (!detailsValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', detailsValidation.error);
      return;
    }
    
    const minLengthValidation = validateMinLength(formData.illness_details, 20, 'Illness details');
    if (!minLengthValidation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', minLengthValidation.error);
      return;
    }

    setSubmitting(true);
    try {
      await apiService.post(APP_CONFIG.ENDPOINTS.SICK_LEAVES, {
        title: sanitizeText(formData.illness),
        illness: sanitizeText(formData.illness),
        illness_details: sanitizeText(formData.illness_details),
        need_medical_attention: formData.need_medical_attention,
        contact_parents: formData.contact_parents,
      });

      hapticService.onSuccess();
      Alert.alert('Success', 'Sick leave request submitted successfully', [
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
        <Text style={styles.headerTitle}>Sick Leave Request</Text>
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

        {/* Illness */}
        <View style={styles.section}>
          <Text style={styles.label}>Illness *</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Enter type of illness"
            value={formData.illness}
            onChangeText={(text) =>
              setFormData({ ...formData, illness: text })
            }
          />
        </View>

        {/* Illness Details */}
        <View style={styles.section}>
          <Text style={styles.label}>Illness Details *</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Provide detailed description of your illness"
            value={formData.illness_details}
            onChangeText={(text) =>
              setFormData({ ...formData, illness_details: text })
            }
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Need Medical Attention Toggle */}
        <View style={styles.section}>
          <View style={styles.toggleContainer}>
            <View style={styles.toggleLabelContainer}>
              <Text style={styles.toggleLabel}>Need Medical Attention</Text>
              <Switch
                value={formData.need_medical_attention}
                onValueChange={(value) =>
                  setFormData({ ...formData, need_medical_attention: value })
                }
                trackColor={{
                  false: theme.colors.border,
                  true: theme.colors.primary,
                }}
                thumbcolor={theme.colors.black}
              />
            </View>
            <Text style={styles.toggleContext}>
              Do you need to see a doctor?
            </Text>
          </View>
        </View>

        {/* Contact Parents Toggle */}
        <View style={styles.section}>
          <View style={styles.toggleContainer}>
            <View style={styles.toggleLabelContainer}>
              <Text style={styles.toggleLabel}>Contact Parents</Text>
              <Switch
                value={formData.contact_parents}
                onValueChange={(value) =>
                  setFormData({ ...formData, contact_parents: value })
                }
                trackColor={{
                  false: theme.colors.border,
                  true: theme.colors.primary,
                }}
                thumbcolor={theme.colors.black}
              />
            </View>
            <Text style={styles.toggleContext}>
              Should we inform your parents?
            </Text>
          </View>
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
  toggleContainer: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.white,
  },
  toggleLabelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  toggleLabel: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
  },
  toggleContext: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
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

