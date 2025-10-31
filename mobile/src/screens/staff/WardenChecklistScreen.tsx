import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { APP_CONFIG } from '../../config/app.config';
import { colors } from '../../theme/colors';
import { useOfflineQueue } from '../../hooks/useOfflineQueue';
import { OfflineIndicator } from '../../components/shared/OfflineIndicator';

interface ChecklistItem {
  id: number;
  title: string;
  description: string;
  category: 'security' | 'cleanliness' | 'maintenance' | 'general';
  status: 'pending' | 'completed' | 'in_progress';
  priority: 'low' | 'medium' | 'high';
  assigned_to?: string;
  due_date?: string;
  completed_at?: string;
  tenant_id: string;
  created_at: string;
  updated_at: string;
}

export const WardenChecklistScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const { addAction, isOnline } = useOfflineQueue();
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchChecklist = async () => {
    try {
      const response = await apiService.get<{ data: ChecklistItem[] }>(APP_CONFIG.ENDPOINTS.WARDEN_CHECKLIST);
      setChecklistItems(response.data);
    } catch (error) {
      console.error('Checklist fetch error:', error);
      // Mock data for demo
      setChecklistItems([
        {
          id: 1,
          title: 'Room Inspections',
          description: 'Check all rooms for cleanliness and maintenance issues',
          category: 'cleanliness',
          status: 'pending',
          priority: 'high',
          due_date: '2025-10-22',
          tenant_id: 'tenant_1',
          created_at: '2025-10-15T08:00:00Z',
          updated_at: '2025-10-15T08:00:00Z',
        },
        {
          id: 2,
          title: 'Security Rounds',
          description: 'Complete security rounds of all floors',
          category: 'security',
          status: 'completed',
          priority: 'high',
          completed_at: '2025-10-15T10:30:00Z',
          tenant_id: 'tenant_1',
          created_at: '2025-10-15T08:00:00Z',
          updated_at: '2025-10-15T10:30:00Z',
        },
        {
          id: 3,
          title: 'Common Area Cleaning',
          description: 'Ensure common areas are cleaned and organized',
          category: 'cleanliness',
          status: 'in_progress',
          priority: 'medium',
          assigned_to: 'HK Team',
          tenant_id: 'tenant_1',
          created_at: '2025-10-15T09:00:00Z',
          updated_at: '2025-10-15T11:00:00Z',
        },
        {
          id: 4,
          title: 'Emergency Equipment Check',
          description: 'Verify fire extinguishers and emergency exits',
          category: 'security',
          status: 'pending',
          priority: 'high',
          due_date: '2025-10-22',
          tenant_id: 'tenant_1',
          created_at: '2025-10-15T08:00:00Z',
          updated_at: '2025-10-15T08:00:00Z',
        },
        {
          id: 5,
          title: 'Maintenance Review',
          description: 'Review pending maintenance requests',
          category: 'maintenance',
          status: 'completed',
          priority: 'medium',
          completed_at: '2025-10-15T09:15:00Z',
          tenant_id: 'tenant_1',
          created_at: '2025-10-15T08:00:00Z',
          updated_at: '2025-10-15T09:15:00Z',
        },
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchChecklist();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchChecklist();
  };

  const handleStatusChange = async (itemId: number, newStatus: 'pending' | 'completed' | 'in_progress') => {
    try {
      const payload = {
        status: newStatus,
        updated_by: user?.name,
      };

      if (isOnline) {
        await apiService.put(`${APP_CONFIG.ENDPOINTS.WARDEN_CHECKLIST}/${itemId}/status`, payload);
        Alert.alert('Success', 'Checklist item updated successfully');
      } else {
        await addAction('checklist_update', {
          item_id: itemId,
          ...payload
        });
        Alert.alert('Offline', 'Checklist update queued for sync when online');
      }

      // Update local state optimistically
      setChecklistItems(prev =>
        prev.map(item =>
          item.id === itemId
            ? { 
                ...item, 
                status: newStatus, 
                updated_at: new Date().toISOString(),
                completed_at: newStatus === 'completed' ? new Date().toISOString() : item.completed_at
              }
            : item
        )
      );
    } catch (error) {
      console.error('Checklist update error:', error);
      // Queue for offline sync even on error
      await addAction('checklist_update', {
        item_id: itemId,
        status: newStatus,
        updated_by: user?.name,
      });
      Alert.alert('Queued', 'Failed to update checklist. Added to offline queue.');
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'security': return 'lock-closed-outline';
      case 'cleanliness': return 'broom-outline';
      case 'maintenance': return 'construct-outline';
      default: return 'clipboard-outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return colors.success;
      case 'in_progress': return colors.warning;
      default: return colors.textMuted;
    }
  };

  const ChecklistCard = ({ item }: { item: ChecklistItem }) => (
    <View style={styles.checklistCard}>
      <View style={styles.cardHeader}>
        <View style={styles.categoryContainer}>
          <Ionicons name={getCategoryIcon(item.category)} size={20} color={colors.primary} style={styles.categoryIcon} />
          <Text style={styles.categoryText}>{item.category.toUpperCase()}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>

      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.description}>{item.description}</Text>

      {item.assigned_to && (
        <Text style={styles.assignedTo}>Assigned to: {item.assigned_to}</Text>
      )}

      {item.due_date && (
        <Text style={styles.dueDate}>Due: {new Date(item.due_date).toLocaleDateString()}</Text>
      )}

      {item.status !== 'completed' && (
        <View style={styles.actions}>
          {item.status === 'pending' && (
            <TouchableOpacity
              style={[styles.actionButton, styles.startButton]}
              onPress={() => handleStatusChange(item.id, 'in_progress')}>
              <Text style={styles.startButtonText}>Start</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.actionButton, styles.completeButton]}
            onPress={() => handleStatusChange(item.id, 'completed')}>
            <Text style={styles.completeButtonText}>Complete</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const pendingCount = checklistItems.filter(item => item.status === 'pending').length;
  const inProgressCount = checklistItems.filter(item => item.status === 'in_progress').length;
  const completedCount = checklistItems.filter(item => item.status === 'completed').length;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      <OfflineIndicator />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Checklist</Text>
          <Text style={styles.subGreeting}>Daily tasks and inspections</Text>
        </View>
      </View>

      {/* Summary */}
      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNumber, { color: colors.error }]}>{pendingCount}</Text>
          <Text style={styles.summaryLabel}>Pending</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNumber, { color: colors.warning }]}>{inProgressCount}</Text>
          <Text style={styles.summaryLabel}>In Progress</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNumber, { color: colors.success }]}>{completedCount}</Text>
          <Text style={styles.summaryLabel}>Completed</Text>
        </View>
      </View>

      {/* Checklist Items */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Daily Checklist</Text>
        {checklistItems.map((item) => (
          <ChecklistCard key={item.id} item={item} />
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.primary,
    padding: 20,
    paddingTop: 60,
  },
  greeting: {
    color: colors.surface,
    fontSize: 24,
    fontWeight: 'bold',
  },
  subGreeting: {
    color: colors.surface,
    fontSize: 14,
    opacity: 0.8,
    marginTop: 4,
  },
  summary: {
    backgroundColor: colors.surface,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  summaryLabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  checklistCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    color: colors.surface,
    fontSize: 10,
    fontWeight: '600',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: 8,
  },
  assignedTo: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 4,
  },
  dueDate: {
    fontSize: 12,
    color: colors.warning,
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: colors.warning,
  },
  completeButton: {
    backgroundColor: colors.success,
  },
  startButtonText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '600',
  },
  completeButtonText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '600',
  },
});
