import React from 'react';
import { View, StyleSheet } from 'react-native';
import { OutPassHistoryEntry } from '../../api/outpass';
import { Text } from './Text';

type Props = {
  entries: OutPassHistoryEntry[];
};

export function OutPassTimeline({ entries }: Props): JSX.Element {
  if (entries.length === 0) {
    return (
      <View style={styles.empty}>
        <Text color="subtle">No activity yet.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {entries.map((entry, index) => (
        <View key={`${entry.changed_at}-${entry.to_status}-${index}`} style={styles.row}>
          <View style={styles.iconWrapper}>
            <View style={styles.dot} />
            {index < entries.length - 1 ? <View style={styles.line} /> : null}
          </View>
          <View style={styles.content}>
            <Text variant="title">{entry.timeline_label ?? entry.to_status.toUpperCase()}</Text>
            <Text variant="caption" color="subtle">
              {entry.changed_at ? new Date(entry.changed_at).toLocaleString() : 'Pending'}
            </Text>
            {entry.timeline_description ? (
              <Text variant="body" style={styles.description}>
                {entry.timeline_description}
              </Text>
            ) : null}
            {entry.note ? (
              <Text variant="caption" color="subtle">
                Note: {entry.note}
              </Text>
            ) : null}
            {entry.acted_by ? (
              <Text variant="caption" color="subtle">
                By {entry.acted_by}
              </Text>
            ) : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  row: {
    flexDirection: 'row',
  },
  iconWrapper: {
    alignItems: 'center',
    marginRight: 12,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#1E56D9',
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: '#E5E7EB',
    marginTop: 2,
  },
  content: {
    flex: 1,
    paddingBottom: 16,
  },
  description: {
    marginTop: 4,
  },
  empty: {
    paddingVertical: 24,
    alignItems: 'center',
  },
});

