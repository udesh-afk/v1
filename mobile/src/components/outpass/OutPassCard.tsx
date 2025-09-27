import React from 'react';
import { View, StyleSheet } from 'react-native';
import { OutPass } from '../../api/outpass';
import { Text } from './Text';

const STATUS_COLORS: Record<OutPass['status'], string> = {
  pending: '#1E56D9',
  approved: '#119F3C',
  declined: '#D91E1E',
  expired: '#6F7380',
  cancelled: '#6F7380',
};

const formatDateTime = (value: string) => new Date(value).toLocaleString();

export function OutPassCard({ outpass }: { outpass: OutPass }): JSX.Element {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text variant="title">{outpass.reason.toUpperCase()}</Text>
        <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[outpass.status] }]}>
          <Text variant="caption" color="primary" style={styles.statusText}>
            {outpass.status.toUpperCase()}
          </Text>
        </View>
      </View>

      {outpass.note ? (
        <Text variant="body" color="subtle" style={styles.note}>
          {outpass.note}
        </Text>
      ) : null}

      <Text variant="caption" color="subtle">
        Requested: {formatDateTime(outpass.requested_at)}
      </Text>
      <Text variant="caption" color="subtle">
        Valid until: {formatDateTime(outpass.valid_until)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
  },
  note: {
    marginBottom: 8,
  },
});
