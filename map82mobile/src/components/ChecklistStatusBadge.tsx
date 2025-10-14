/**
 * ChecklistStatusBadge - Display checklist status with color coding
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ChecklistInstance, getStatusLabel, getStatusColor } from '../api/checklist';

interface ChecklistStatusBadgeProps {
  status: ChecklistInstance['status'];
}

export default function ChecklistStatusBadge({ status }: ChecklistStatusBadgeProps) {
  const label = getStatusLabel(status);
  const color = getStatusColor(status);

  return (
    <View style={[styles.badge, { backgroundColor: `${color}15` }]}>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});




