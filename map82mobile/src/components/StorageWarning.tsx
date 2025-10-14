import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useOfflineQueue } from '../store/offlineQueue';

/**
 * StorageWarning Component
 * 
 * Displays a warning banner when AsyncStorage usage is high (>75%)
 * or almost full (>90%). Provides actions to sync queue or clear it.
 * 
 * Usage: Add to top of main screen/navigation components:
 * <StorageWarning />
 */
export const StorageWarning: React.FC = () => {
  const { storageWarning, flush, clear } = useOfflineQueue();

  if (!storageWarning) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.text}>⚠️ {storageWarning}</Text>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.button} onPress={flush}>
          <Text style={styles.buttonText}>Sync Now</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.button, styles.clearButton]} 
          onPress={() => {
            if (confirm('Clear all pending offline changes? This cannot be undone.')) {
              clear();
            }
          }}
        >
          <Text style={styles.buttonText}>Clear Queue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F59E0B',
  },
  text: {
    color: '#92400E',
    fontSize: 14,
    marginBottom: 8,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  clearButton: {
    backgroundColor: '#EF4444',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});

