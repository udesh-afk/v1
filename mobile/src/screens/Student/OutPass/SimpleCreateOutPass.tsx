import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Switch,
} from 'react-native';
import { useStudentStore } from '../../../store/student';
import { useNavigation } from '@react-navigation/native';

export default function SimpleCreateOutPass() {
  const navigation = useNavigation<any>();
  const { createOutpass, loading } = useStudentStore();
  
  const [reason, setReason] = useState<'normal' | 'leave' | 'sick'>('normal');
  const [overnight, setOvernight] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');

    if (!reason) {
      setError('Please select a reason');
      return;
    }

    if (note.trim().length < 10) {
      setError('Please provide a detailed note (at least 10 characters)');
      return;
    }

    try {
      const result = await createOutpass({
        reason,
        overnight,
        note: note.trim(),
      });

      if (result) {
        Alert.alert(
          'Success',
          'Out-pass request submitted successfully',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      } else {
        setError('Failed to create out-pass. Please try again.');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to create out-pass');
    }
  };

  const ReasonOption = ({ value, label, icon }: { value: string; label: string; icon: string }) => (
    <TouchableOpacity
      style={[
        styles.reasonOption,
        reason === value && styles.reasonOptionSelected,
      ]}
      onPress={() => setReason(value as any)}
    >
      <Text style={styles.reasonIcon}>{icon}</Text>
      <Text
        style={[
          styles.reasonLabel,
          reason === value && styles.reasonLabelSelected,
        ]}
      >
        {label}
      </Text>
      {reason === value && (
        <Text style={styles.checkmark}>✓</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Request Out-Pass</Text>
        <Text style={styles.subtitle}>
          Fill in the details below to request an out-pass
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Reason for Out-Pass *</Text>
        <View style={styles.reasonContainer}>
          <ReasonOption value="normal" label="Regular" icon="🚪" />
          <ReasonOption value="leave" label="Leave" icon="✈️" />
          <ReasonOption value="sick" label="Medical" icon="🏥" />
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.switchRow}>
          <View style={styles.switchLabel}>
            <Text style={styles.sectionTitle}>Overnight Stay</Text>
            <Text style={styles.switchDescription}>
              Will you be staying overnight?
            </Text>
          </View>
          <Switch
            value={overnight}
            onValueChange={setOvernight}
            trackColor={{ false: '#E5E7EB', true: '#93C5FD' }}
            thumbColor={overnight ? '#1E56D9' : '#F3F4F6'}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Additional Details *</Text>
        <TextInput
          style={styles.textArea}
          placeholder="Provide detailed reason for your out-pass request..."
          value={note}
          onChangeText={setNote}
          multiline
          numberOfLines={6}
          textAlignVertical="top"
          maxLength={500}
        />
        <Text style={styles.charCount}>
          {note.length}/500 characters
        </Text>
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
        </View>
      ) : null}

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
          disabled={loading.creating}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.submitButton, loading.creating && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading.creating}
        >
          {loading.creating ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>Submit Request</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoIcon}>ℹ️</Text>
        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>Note:</Text>
          <Text style={styles.infoText}>
            Your request will be sent to the warden for approval. 
            You'll be notified once it's reviewed.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  reasonContainer: {
    gap: 12,
  },
  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  reasonOptionSelected: {
    borderColor: '#1E56D9',
    backgroundColor: '#EFF6FF',
  },
  reasonIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  reasonLabel: {
    flex: 1,
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  reasonLabelSelected: {
    color: '#1E56D9',
    fontWeight: '600',
  },
  checkmark: {
    fontSize: 20,
    color: '#1E56D9',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
  },
  switchLabel: {
    flex: 1,
    marginRight: 16,
  },
  switchDescription: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  textArea: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    minHeight: 120,
  },
  charCount: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'right',
    marginTop: 8,
  },
  errorContainer: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 14,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#1E56D9',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#1E56D9',
  },
  infoIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E56D9',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: '#1E40AF',
    lineHeight: 18,
  },
});

