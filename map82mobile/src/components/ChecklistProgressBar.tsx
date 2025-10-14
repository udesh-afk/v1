/**
 * ChecklistProgressBar - Visual progress indicator
 * 
 * Shows completion percentage with color coding
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface ChecklistProgressBarProps {
  percentage: number;
  showLabel?: boolean;
}

export default function ChecklistProgressBar({
  percentage,
  showLabel = true,
}: ChecklistProgressBarProps) {
  const getColor = () => {
    if (percentage === 100) return '#10B981'; // Green
    if (percentage >= 50) return '#3B82F6'; // Blue
    if (percentage > 0) return '#F59E0B'; // Amber
    return '#E5E7EB'; // Gray
  };

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${percentage}%`,
              backgroundColor: getColor(),
            },
          ]}
        />
      </View>
      {showLabel && <Text style={styles.label}>{percentage}%</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  track: {
    flex: 1,
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
  label: {
    marginLeft: 8,
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    minWidth: 40,
    textAlign: 'right',
  },
});




