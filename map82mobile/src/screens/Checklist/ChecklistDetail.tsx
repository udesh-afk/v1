/**
 * ChecklistDetail - Detailed view of a single checklist
 * 
 * Features:
 * - Display all checklist items
 * - Mark items as Done/NA
 * - Add comments and photos
 * - Submit for review
 * - View manager feedback
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useChecklistStore } from '../../store/checklist';
import { useAuthStore } from '../../store/auth';
import ChecklistItemRow from '../../components/ChecklistItemRow';
import ChecklistProgressBar from '../../components/ChecklistProgressBar';
import ChecklistStatusBadge from '../../components/ChecklistStatusBadge';
import { getCompletionPercentage, isChecklistComplete } from '../../api/checklist';

type ChecklistDetailProps = {
  navigation: NativeStackNavigationProp<any>;
  route: RouteProp<{ params: { checklistId: number } }, 'params'>;
};

export default function ChecklistDetail({ navigation, route }: ChecklistDetailProps) {
  const { checklistId } = route.params;
  const { token } = useAuthStore();
  const { checklists, markItem, submit, loading } = useChecklistStore();

  const [submitting, setSubmitting] = useState(false);

  const checklist = checklists.find((c) => c.id === checklistId);

  useEffect(() => {
    navigation.setOptions({
      title: checklist ? `${checklist.shift} Checklist` : 'Checklist',
    });
  }, [checklist, navigation]);

  if (!checklist) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Checklist not found</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const completionPercentage = getCompletionPercentage(checklist);
  const isComplete = isChecklistComplete(checklist);
  const canSubmit =
    isComplete &&
    checklist.status === 'Pending' &&
    !submitting;

  const handleMarkItem = async (
    code: string,
    state: 'Done' | 'NA',
    comment?: string,
    photos?: string[]
  ) => {
    if (!token) return;
    await markItem(token, checklistId, code, state, comment, photos);
  };

  const handleSubmit = () => {
    if (!token || !canSubmit) return;

    Alert.alert(
      'Submit Checklist',
      'Are you sure you want to submit this checklist for review? You won\'t be able to make changes after submission.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Submit',
          style: 'default',
          onPress: async () => {
            setSubmitting(true);
            try {
              await submit(token, checklistId);
              Alert.alert(
                'Success',
                'Checklist submitted successfully!',
                [
                  {
                    text: 'OK',
                    onPress: () => navigation.goBack(),
                  },
                ]
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to submit checklist. Please try again.');
            } finally {
              setSubmitting(false);
            }
          },
        },
      ]
    );
  };

  const isEditable = checklist.status === 'Pending' || checklist.status === 'SentBack';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>{checklist.shift} Shift</Text>
            <Text style={styles.subtitle}>{checklist.role}</Text>
            <Text style={styles.date}>
              {new Date(checklist.date).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>
          <ChecklistStatusBadge status={checklist.status} />
        </View>

        {/* Progress */}
        <View style={styles.progressSection}>
          <Text style={styles.progressLabel}>
            {checklist.completed_tasks} of {checklist.total_tasks} tasks completed
          </Text>
          <ChecklistProgressBar percentage={completionPercentage} />
        </View>

        {/* Manager feedback if sent back */}
        {checklist.status === 'SentBack' && checklist.manager_note && (
          <View style={styles.feedbackContainer}>
            <Text style={styles.feedbackLabel}>📝 Manager Feedback:</Text>
            <Text style={styles.feedbackText}>{checklist.manager_note}</Text>
          </View>
        )}
      </View>

      {/* Items List */}
      <ScrollView
        style={styles.itemsContainer}
        contentContainerStyle={styles.itemsContent}
      >
        {checklist.items.map((item) => (
          <ChecklistItemRow
            key={item.id}
            item={item}
            onMark={(state, comment, photos) =>
              handleMarkItem(item.code, state, comment, photos)
            }
            disabled={!isEditable}
          />
        ))}
      </ScrollView>

      {/* Submit Button */}
      {isEditable && (
        <View style={styles.footer}>
          {!isComplete && (
            <Text style={styles.incompleteWarning}>
              ⚠️ Complete all tasks before submitting
            </Text>
          )}
          <TouchableOpacity
            style={[styles.submitButton, !canSubmit && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={!canSubmit}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>
                {isComplete ? 'Submit for Review' : 'Complete All Tasks First'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Read-only notice */}
      {!isEditable && (
        <View style={styles.readOnlyNotice}>
          <Text style={styles.readOnlyText}>
            {checklist.status === 'Submitted'
              ? '✓ Submitted - Waiting for manager approval'
              : '✓ Approved by manager'}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    marginBottom: 16,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#1E56D9',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  date: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 4,
  },
  progressSection: {
    marginTop: 12,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  feedbackContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
  },
  feedbackLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 6,
  },
  feedbackText: {
    fontSize: 14,
    color: '#78350F',
    lineHeight: 20,
  },
  itemsContainer: {
    flex: 1,
  },
  itemsContent: {
    padding: 16,
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  incompleteWarning: {
    fontSize: 13,
    color: '#F59E0B',
    textAlign: 'center',
    marginBottom: 12,
    fontWeight: '500',
  },
  submitButton: {
    backgroundColor: '#1E56D9',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  readOnlyNotice: {
    padding: 16,
    backgroundColor: '#D1FAE5',
    borderTopWidth: 1,
    borderTopColor: '#10B981',
  },
  readOnlyText: {
    fontSize: 14,
    color: '#065F46',
    textAlign: 'center',
    fontWeight: '600',
  },
});




