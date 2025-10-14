/**
 * ChecklistCard - Display a checklist summary in a list
 * 
 * Shows checklist title, progress, status, and shift information
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChecklistInstance, getCompletionPercentage } from '../api/checklist';
import ChecklistProgressBar from './ChecklistProgressBar';
import ChecklistStatusBadge from './ChecklistStatusBadge';

interface ChecklistCardProps {
  checklist: ChecklistInstance;
  onPress: () => void;
}

export default function ChecklistCard({ checklist, onPress }: ChecklistCardProps) {
  const completionPercentage = getCompletionPercentage(checklist);
  const isOverdue = checklist.status === 'Pending' && new Date(checklist.date) < new Date();

  return (
    <TouchableOpacity
      style={[styles.card, isOverdue && styles.cardOverdue]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Header with shift and date */}
      <View style={styles.header}>
        <Text style={styles.shift}>{checklist.shift}</Text>
        <ChecklistStatusBadge status={checklist.status} />
      </View>

      {/* Role and date */}
      <Text style={styles.role}>{checklist.role} Checklist</Text>
      <Text style={styles.date}>
        {new Date(checklist.date).toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        })}
      </Text>

      {/* Progress */}
      <View style={styles.progressSection}>
        <Text style={styles.progressText}>
          {checklist.completed_tasks} of {checklist.total_tasks} tasks completed
        </Text>
        <ChecklistProgressBar percentage={completionPercentage} />
      </View>

      {/* Manager note if sent back */}
      {checklist.status === 'SentBack' && checklist.manager_note && (
        <View style={styles.noteContainer}>
          <Text style={styles.noteLabel}>Manager Feedback:</Text>
          <Text style={styles.noteText} numberOfLines={2}>
            {checklist.manager_note}
          </Text>
        </View>
      )}

      {/* Overdue warning */}
      {isOverdue && (
        <View style={styles.overdueWarning}>
          <Text style={styles.overdueText}>⚠️ Overdue - Please complete ASAP</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardOverdue: {
    borderLeftWidth: 4,
    borderLeftColor: '#EF4444',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  shift: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  role: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  date: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 12,
  },
  progressSection: {
    marginTop: 8,
  },
  progressText: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
    fontWeight: '500',
  },
  noteContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
  },
  noteLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 4,
  },
  noteText: {
    fontSize: 13,
    color: '#78350F',
  },
  overdueWarning: {
    marginTop: 12,
    padding: 8,
    backgroundColor: '#FEE2E2',
    borderRadius: 6,
  },
  overdueText: {
    fontSize: 12,
    color: '#991B1B',
    fontWeight: '600',
    textAlign: 'center',
  },
});




