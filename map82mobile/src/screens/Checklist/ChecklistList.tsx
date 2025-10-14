/**
 * ChecklistList - Display today's checklists for the user
 * 
 * Features:
 * - Shows all checklists assigned to user
 * - Filter by shift
 * - Pull to refresh
 * - Offline queue indicator
 * - Navigate to detail screen
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useChecklistStore } from '../../store/checklist';
import { useAuthStore } from '../../store/auth';
import ChecklistCard from '../../components/ChecklistCard';
import { ChecklistInstance } from '../../api/checklist';

type ChecklistListProps = {
  navigation: NativeStackNavigationProp<any>;
};

export default function ChecklistList({ navigation }: ChecklistListProps) {
  const { token } = useAuthStore();
  const { checklists, loading, error, offlineQueue, fetchToday, syncOfflineQueue, clearError } =
    useChecklistStore();

  const [selectedShift, setSelectedShift] = useState<string | undefined>(undefined);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (token) {
      fetchToday(token, selectedShift);
    }
  }, [token, selectedShift]);

  const handleRefresh = async () => {
    if (!token) return;

    setRefreshing(true);
    try {
      await fetchToday(token, selectedShift);
      if (offlineQueue.length > 0) {
        await syncOfflineQueue(token);
      }
    } finally {
      setRefreshing(false);
    }
  };

  const handleCardPress = (checklist: ChecklistInstance) => {
    navigation.navigate('ChecklistDetail', { checklistId: checklist.id });
  };

  const shifts = ['All', 'Daily', 'Morning', 'Evening', 'Night'];

  const filteredChecklists = checklists;

  const pendingCount = filteredChecklists.filter(
    (c) => c.status === 'Pending' && c.completed_tasks < c.total_tasks
  ).length;

  const sentBackCount = filteredChecklists.filter((c) => c.status === 'SentBack').length;

  if (loading && !refreshing && checklists.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
        <Text style={styles.loadingText}>Loading checklists...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Stats */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Checklists</Text>
        <Text style={styles.headerSubtitle}>
          {pendingCount} pending • {sentBackCount} need revision
        </Text>
      </View>

      {/* Shift Filter */}
      <View style={styles.filterContainer}>
        <Text style={styles.filterLabel}>Shift:</Text>
        <View style={styles.filterButtons}>
          {shifts.map((shift) => {
            const isSelected =
              (shift === 'All' && !selectedShift) || selectedShift === shift;
            return (
              <TouchableOpacity
                key={shift}
                style={[styles.filterButton, isSelected && styles.filterButtonActive]}
                onPress={() => setSelectedShift(shift === 'All' ? undefined : shift)}
              >
                <Text
                  style={[styles.filterButtonText, isSelected && styles.filterButtonTextActive]}
                >
                  {shift}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Offline Queue Banner */}
      {offlineQueue.length > 0 && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>
            📤 {offlineQueue.length} action(s) pending sync
          </Text>
          <TouchableOpacity
            onPress={() => token && syncOfflineQueue(token)}
            style={styles.syncButton}
          >
            <Text style={styles.syncButtonText}>Sync Now</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Error Banner */}
      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={clearError}>
            <Text style={styles.dismissText}>Dismiss</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Checklist List */}
      {filteredChecklists.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyTitle}>No Checklists Today</Text>
          <Text style={styles.emptyText}>
            You don't have any checklists assigned for today.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredChecklists}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <ChecklistCard checklist={item} onPress={() => handleCardPress(item)} />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#1E56D9']}
              tintColor="#1E56D9"
            />
          }
        />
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
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  header: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  filterContainer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  filterButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  filterButtonActive: {
    backgroundColor: '#1E56D9',
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  offlineBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FEF3C7',
    borderBottomWidth: 1,
    borderBottomColor: '#F59E0B',
  },
  offlineText: {
    flex: 1,
    fontSize: 13,
    color: '#92400E',
    fontWeight: '500',
  },
  syncButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F59E0B',
    borderRadius: 6,
  },
  syncButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  errorBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FEE2E2',
    borderBottomWidth: 1,
    borderBottomColor: '#EF4444',
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#991B1B',
    fontWeight: '500',
  },
  dismissText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#991B1B',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  listContent: {
    padding: 16,
  },
});




