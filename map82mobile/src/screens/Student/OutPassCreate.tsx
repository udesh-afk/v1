import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useStudentStore } from '../../store/student';

const OutPassCreate: React.FC = () => {
  const { loading, error, createOutpass, clearError } = useStudentStore();
  const [reason, setReason] = useState<'normal' | 'leave' | 'sick'>('normal');
  const [overnight, setOvernight] = useState(false);
  const [note, setNote] = useState('');

  const handleSubmit = async () => {
    if (!reason.trim()) {
      Alert.alert('Error', 'Please select a reason for your out-pass');
      return;
    }

    try {
      const newOutpass = await createOutpass({
        reason,
        overnight,
        note: note.trim() || undefined,
      });

      if (newOutpass) {
        Alert.alert(
          'Success',
          'Out-pass request submitted successfully!',
          [{ text: 'OK', onPress: () => {
            // Reset form
            setReason('normal');
            setOvernight(false);
            setNote('');
          }}]
        );
      }
    } catch (error) {
      // Error handling is done in the store
    }
  };

  const reasons = [
    { value: 'normal', label: 'Normal Outing' },
    { value: 'leave', label: 'Leave' },
    { value: 'sick', label: 'Medical/Sick' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.title}>Create Out-Pass</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Reason for Out-Pass</Text>
        {reasons.map((reasonOption) => (
          <TouchableOpacity
            key={reasonOption.value}
            style={[
              styles.reasonButton,
              reason === reasonOption.value && styles.reasonButtonSelected,
            ]}
            onPress={() => setReason(reasonOption.value as any)}
          >
            <Text
              style={[
                styles.reasonButtonText,
                reason === reasonOption.value && styles.reasonButtonTextSelected,
              ]}
            >
              {reasonOption.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Stay Duration</Text>
        <TouchableOpacity
          style={[styles.checkboxButton, overnight && styles.checkboxButtonSelected]}
          onPress={() => setOvernight(!overnight)}
        >
          <Text
            style={[
              styles.checkboxButtonText,
              overnight && styles.checkboxButtonTextSelected,
            ]}
          >
            🌙 Overnight Stay
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Additional Note (Optional)</Text>
        <TextInput
          style={styles.textInput}
          value={note}
          onChangeText={setNote}
          placeholder="Any additional information..."
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.submitButton, loading.creating && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={loading.creating}
      >
        {loading.creating ? (
          <ActivityIndicator color="white" size="small" />
        ) : (
          <Text style={styles.submitButtonText}>Submit Out-Pass Request</Text>
        )}
      </TouchableOpacity>

      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>
          ℹ️ Your out-pass will be valid for 8 hours from the time of approval.
          You'll receive a notification once it's reviewed.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  contentContainer: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  reasonButton: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  reasonButtonSelected: {
    backgroundColor: '#1E56D9',
    borderColor: '#1E56D9',
  },
  reasonButtonText: {
    fontSize: 16,
    color: '#374151',
    textAlign: 'center',
  },
  reasonButtonTextSelected: {
    color: 'white',
    fontWeight: '600',
  },
  checkboxButton: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  checkboxButtonSelected: {
    backgroundColor: '#1E56D9',
    borderColor: '#1E56D9',
  },
  checkboxButtonText: {
    fontSize: 16,
    color: '#374151',
  },
  checkboxButtonTextSelected: {
    color: 'white',
    fontWeight: '600',
  },
  textInput: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    fontSize: 16,
    minHeight: 80,
  },
  errorContainer: {
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: '#1E56D9',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  infoContainer: {
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    padding: 12,
  },
  infoText: {
    color: '#1E40AF',
    fontSize: 14,
    lineHeight: 20,
  },
});

export default OutPassCreate;
