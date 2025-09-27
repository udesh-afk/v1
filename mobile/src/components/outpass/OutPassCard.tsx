import React from 'react';
import { View } from 'react-native';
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
    <View
      style={{
        borderRadius: 16,
        padding: 16,
        backgroundColor: 'white',
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <Text variant="title">{outpass.reason.toUpperCase()}</Text>
        <View style={{
          backgroundColor: STATUS_COLORS[outpass.status],
          paddingHorizontal: 12,
          paddingVertical: 6,
          borderRadius: 12,
        }}>
          <Text variant="caption" color="primary" style={{ color: 'white' }}>
            {outpass.status.toUpperCase()}
          </Text>
        </View>
      </View>

      {outpass.note ? (
        <Text variant="body" color="subtle" style={{ marginBottom: 8 }}>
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
