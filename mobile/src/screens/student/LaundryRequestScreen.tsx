import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { APP_CONFIG } from '../../config/app.config';
import { format } from 'date-fns';

interface LaundryRequest {
  id: number;
  request_number: string;
  item_counts: {
    shirts: number;
    pants: number;
    towels: number;
    bedsheets: number;
    others: number;
  };
  total_weight: number;
  status: 'requested' | 'processing' | 'ready' | 'completed';
  requested_at: string;
  ready_at?: string;
  completed_at?: string;
  handover_note?: string;
  verify_note?: string;
}

export const LaundryRequestScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [requests, setRequests] = useState<LaundryRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRequest, setNewRequest] = useState({
    shirts: 0,
    pants: 0,
    towels: 0,
    bedsheets: 0,
    others: 0,
    total_weight: 0,
  });

  const fetchRequests = async () => {
    try {
      const response = await apiService.get<{ data: LaundryRequest[] }>(
        `${APP_CONFIG.ENDPOINTS.LAUNDRY}/requests`
      );
      setRequests(response.data);
    } catch (error) {
      console.error('Error fetching laundry requests:', error);
      // Mock data
      setRequests([
        {
          id: 1,
          request_number: 'LND001',
          item_counts: { shirts: 5, pants: 3, towels: 2, bedsheets: 1, others: 0 },
          total_weight: 3.5,
          status: 'processing',
          requested_at: '2025-10-14T10:00:00Z',
        },
        {
          id: 2,
          request_number: 'LND002',
          item_counts: { shirts: 3, pants: 2, towels: 1, bedsheets: 0, others: 1 },
          total_weight: 2.0,
          status: 'ready',
          requested_at: '2025-10-13T15:30:00Z',
          ready_at: '2025-10-15T09:00:00Z',
        },
        {
          id: 3,
          request_number: 'LND003',
          item_counts: { shirts: 4, pants: 2, towels: 3, bedsheets: 2, others: 0 },
          total_weight: 4.2,
          status: 'completed',
          requested_at: '2025-10-10T11:00:00Z',
          ready_at: '2025-10-12T14:00:00Z',
          completed_at: '2025-10-12T16:30:00Z',
          handover_note: 'All items verified and returned',
        },
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchRequests();
  };

  const handleCreateRequest = async () => {
    const totalItems = 
      newRequest.shirts + 
      newRequest.pants + 
      newRequest.towels + 
      newRequest.bedsheets + 
      newRequest.others;

    if (totalItems === 0) {
      Alert.alert('Error', 'Please add at least one item');
      return;
    }

    if (newRequest.total_weight <= 0) {
      Alert.alert('Error', 'Please enter the total weight');
      return;
    }

    try {
      await apiService.post(`${APP_CONFIG.ENDPOINTS.LAUNDRY}/requests`, {
        item_counts: {
          shirts: newRequest.shirts,
          pants: newRequest.pants,
          towels: newRequest.towels,
          bedsheets: newRequest.bedsheets,
          others: newRequest.others,
        },
        total_weight: newRequest.total_weight,
      });

      Alert.alert('Success', 'Laundry request created successfully!');
      setShowCreateModal(false);
      setNewRequest({
        shirts: 0,
        pants: 0,
        towels: 0,
        bedsheets: 0,
        others: 0,
        total_weight: 0,
      });
      fetchRequests();
    } catch (error) {
      Alert.alert('Error', 'Failed to create laundry request');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'requested':
        return '#FF9800';
      case 'processing':
        return '#2196F3';
      case 'ready':
        return '#4CAF50';
      case 'completed':
        return '#9E9E9E';
      default:
        return '#999';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'requested':
        return '🟡';
      case 'processing':
        return '🔵';
      case 'ready':
        return '🟢';
      case 'completed':
        return '✅';
      default:
        return '⚪';
    }
  };

  const incrementItem = (item: keyof typeof newRequest) => {
    if (item === 'total_weight') {
      setNewRequest(prev => ({ ...prev, [item]: prev[item] + 0.5 }));
    } else {
      setNewRequest(prev => ({ ...prev, [item]: prev[item] + 1 }));
    }
  };

  const decrementItem = (item: keyof typeof newRequest) => {
    if (item === 'total_weight') {
      setNewRequest(prev => ({ ...prev, [item]: Math.max(0, prev[item] - 0.5) }));
    } else {
      setNewRequest(prev => ({ ...prev, [item]: Math.max(0, prev[item] - 1) }));
    }
  };

  const activeRequests = requests.filter(r => r.status !== 'completed');
  const completedRequests = requests.filter(r => r.status === 'completed');

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Laundry Service</Text>
        <TouchableOpacity
          style={styles.newRequestButton}
          onPress={() => setShowCreateModal(true)}>
          <Text style={styles.newRequestButtonText}>+ New</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <Text style={styles.infoIcon}>ℹ️</Text>
          <View style={styles.infoContent}>
            <Text style={styles.infoText}>
              • Submit laundry with item counts and weight
            </Text>
            <Text style={styles.infoText}>
              • Track status: Requested → Processing → Ready
            </Text>
            <Text style={styles.infoText}>
              • Manual verification required on handover
            </Text>
            <Text style={styles.infoText}>
              • You'll receive notification when ready
            </Text>
          </View>
        </View>

        {/* Active Requests */}
        {activeRequests.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Active Requests</Text>
            {activeRequests.map(request => (
              <View key={request.id} style={styles.requestCard}>
                <View style={styles.requestHeader}>
                  <View>
                    <Text style={styles.requestNumber}>{request.request_number}</Text>
                    <Text style={styles.requestDate}>
                      {format(new Date(request.requested_at), 'MMM dd, yyyy HH:mm')}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(request.status) },
                    ]}>
                    <Text style={styles.statusIcon}>{getStatusIcon(request.status)}</Text>
                    <Text style={styles.statusText}>
                      {request.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View style={styles.itemsContainer}>
                  <Text style={styles.itemsTitle}>Items:</Text>
                  <View style={styles.itemsGrid}>
                    {request.item_counts.shirts > 0 && (
                      <Text style={styles.itemText}>👕 {request.item_counts.shirts} Shirts</Text>
                    )}
                    {request.item_counts.pants > 0 && (
                      <Text style={styles.itemText}>👖 {request.item_counts.pants} Pants</Text>
                    )}
                    {request.item_counts.towels > 0 && (
                      <Text style={styles.itemText}>🧺 {request.item_counts.towels} Towels</Text>
                    )}
                    {request.item_counts.bedsheets > 0 && (
                      <Text style={styles.itemText}>🛏️ {request.item_counts.bedsheets} Bedsheets</Text>
                    )}
                    {request.item_counts.others > 0 && (
                      <Text style={styles.itemText}>📦 {request.item_counts.others} Others</Text>
                    )}
                  </View>
                  <Text style={styles.weightText}>
                    Total Weight: {request.total_weight} kg
                  </Text>
                </View>

                {request.status === 'ready' && (
                  <View style={styles.readyBanner}>
                    <Text style={styles.readyIcon}>✅</Text>
                    <Text style={styles.readyText}>
                      Your laundry is ready for pickup!
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Completed Requests */}
        {completedRequests.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Completed Requests</Text>
            {completedRequests.map(request => (
              <View key={request.id} style={[styles.requestCard, styles.completedCard]}>
                <View style={styles.requestHeader}>
                  <View>
                    <Text style={styles.requestNumber}>{request.request_number}</Text>
                    <Text style={styles.requestDate}>
                      {format(new Date(request.requested_at), 'MMM dd, yyyy')}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(request.status) },
                    ]}>
                    <Text style={styles.statusIcon}>{getStatusIcon(request.status)}</Text>
                    <Text style={styles.statusText}>COMPLETED</Text>
                  </View>
                </View>

                <View style={styles.itemsContainer}>
                  <Text style={styles.itemsTitle}>Items:</Text>
                  <View style={styles.itemsGrid}>
                    {request.item_counts.shirts > 0 && (
                      <Text style={styles.itemText}>👕 {request.item_counts.shirts}</Text>
                    )}
                    {request.item_counts.pants > 0 && (
                      <Text style={styles.itemText}>👖 {request.item_counts.pants}</Text>
                    )}
                    {request.item_counts.towels > 0 && (
                      <Text style={styles.itemText}>🧺 {request.item_counts.towels}</Text>
                    )}
                    {request.item_counts.bedsheets > 0 && (
                      <Text style={styles.itemText}>🛏️ {request.item_counts.bedsheets}</Text>
                    )}
                    {request.item_counts.others > 0 && (
                      <Text style={styles.itemText}>📦 {request.item_counts.others}</Text>
                    )}
                  </View>
                </View>

                {request.handover_note && (
                  <Text style={styles.noteText}>Note: {request.handover_note}</Text>
                )}
              </View>
            ))}
          </View>
        )}

        {requests.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🧺</Text>
            <Text style={styles.emptyTitle}>No Laundry Requests</Text>
            <Text style={styles.emptySubtitle}>
              You haven't submitted any laundry requests yet
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => setShowCreateModal(true)}>
              <Text style={styles.emptyButtonText}>Create First Request</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Create Request Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCreateModal(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>New Laundry Request</Text>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Text style={styles.modalClose}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.modalSubtitle}>
              Add item counts and total weight
            </Text>

            {/* Item Counters */}
            <View style={styles.counterContainer}>
              <View style={styles.counterRow}>
                <Text style={styles.counterLabel}>👕 Shirts</Text>
                <View style={styles.counterControls}>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() => decrementItem('shirts')}>
                    <Text style={styles.counterButtonText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.counterValue}>{newRequest.shirts}</Text>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() => incrementItem('shirts')}>
                    <Text style={styles.counterButtonText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.counterRow}>
                <Text style={styles.counterLabel}>👖 Pants</Text>
                <View style={styles.counterControls}>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() => decrementItem('pants')}>
                    <Text style={styles.counterButtonText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.counterValue}>{newRequest.pants}</Text>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() => incrementItem('pants')}>
                    <Text style={styles.counterButtonText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.counterRow}>
                <Text style={styles.counterLabel}>🧺 Towels</Text>
                <View style={styles.counterControls}>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() => decrementItem('towels')}>
                    <Text style={styles.counterButtonText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.counterValue}>{newRequest.towels}</Text>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() => incrementItem('towels')}>
                    <Text style={styles.counterButtonText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.counterRow}>
                <Text style={styles.counterLabel}>🛏️ Bedsheets</Text>
                <View style={styles.counterControls}>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() => decrementItem('bedsheets')}>
                    <Text style={styles.counterButtonText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.counterValue}>{newRequest.bedsheets}</Text>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() => incrementItem('bedsheets')}>
                    <Text style={styles.counterButtonText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.counterRow}>
                <Text style={styles.counterLabel}>📦 Others</Text>
                <View style={styles.counterControls}>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() => decrementItem('others')}>
                    <Text style={styles.counterButtonText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.counterValue}>{newRequest.others}</Text>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() => incrementItem('others')}>
                    <Text style={styles.counterButtonText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.counterRow}>
                <Text style={styles.counterLabel}>⚖️ Total Weight (kg)</Text>
                <View style={styles.counterControls}>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() => decrementItem('total_weight')}>
                    <Text style={styles.counterButtonText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.counterValue}>{newRequest.total_weight.toFixed(1)}</Text>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() => incrementItem('total_weight')}>
                    <Text style={styles.counterButtonText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleCreateRequest}>
              <Text style={styles.submitButtonText}>Submit Request</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#4CAF50',
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  newRequestButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  newRequestButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  infoBanner: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    marginBottom: 20,
  },
  infoIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoText: {
    fontSize: 13,
    color: '#1976D2',
    marginBottom: 4,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  requestCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  completedCard: {
    opacity: 0.7,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  requestNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  requestDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  statusIcon: {
    fontSize: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  itemsContainer: {
    marginBottom: 12,
  },
  itemsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  itemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  itemText: {
    fontSize: 14,
    color: '#333',
    backgroundColor: '#f9f9f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  weightText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
  },
  readyBanner: {
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  readyIcon: {
    fontSize: 24,
  },
  readyText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
    flex: 1,
  },
  noteText: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalClose: {
    fontSize: 28,
    color: '#666',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  counterContainer: {
    gap: 16,
    marginBottom: 24,
  },
  counterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 12,
  },
  counterLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  counterControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  counterButton: {
    backgroundColor: '#4CAF50',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  counterValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    minWidth: 40,
    textAlign: 'center',
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
