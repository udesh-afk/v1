import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

export interface OfflineBannerProps {
  isOnline: boolean;
  offlineQueue: any[];
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({isOnline, offlineQueue}) => {
  if (isOnline && offlineQueue.length === 0) {
    return null;
  }

  const bgColor = isOnline ? '#F59E0B' : '#EF4444';
  const icon = isOnline ? '🔄' : '🔴';
  const statusText = isOnline
    ? `Syncing ${offlineQueue.length} action${offlineQueue.length !== 1 ? 's' : ''}...`
    : `Offline - ${offlineQueue.length} action${offlineQueue.length !== 1 ? 's' : ''} pending sync`;

  return (
    <View style={[styles.banner, {backgroundColor: bgColor}]}>
      <Text style={styles.text}>
        {icon} {statusText}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    padding: 12,
    alignItems: 'center',
  },
  text: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
