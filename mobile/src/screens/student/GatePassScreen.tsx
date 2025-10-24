import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  RefreshControl,
  Modal,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { GatePass } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { format } from 'date-fns';
import { StudentQRCode } from '../../components/StudentQRCode';

export const GatePassScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [gatePasses, setGatePasses] = useState<GatePass[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [newPass, setNewPass] = useState({
    purpose: '',
    outDate: '',
    outTime: '',
    expectedInDate: '',
    expectedInTime: '',
  });

  const fetchGatePasses = async () => {
    try {
      const response = await apiService.get<{ data: GatePass[] }>(
        APP_CONFIG.ENDPOINTS.GATE_PASSES
      );
      setGatePasses(response.data);
    } catch (error) {
      console.error('Error fetching gate passes:', error);
      Alert.alert('Error', 'Failed to fetch gate passes');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchGatePasses();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchGatePasses();
  };

  const handleCreatePass = async () => {
    if (!newPass.purpose || !newPass.outDate || !newPass.outTime || !newPass.expectedInDate || !newPass.expectedInTime) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      await apiService.post(APP_CONFIG.ENDPOINTS.GATE_PASSES, {
        purpose: newPass.purpose,
        out_date: newPass.outDate,
        out_time: newPass.outTime,
        expected_in_date: newPass.expectedInDate,
        expected_in_time: newPass.expectedInTime,
      });

      Alert.alert('Success', 'Gate pass request submitted successfully');
      setShowCreateModal(false);
      setNewPass({
        purpose: '',
        outDate: '',
        outTime: '',
        expectedInDate: '',
        expectedInTime: '',
      });
      fetchGatePasses();
    } catch (error) {
      Alert.alert('Error', 'Failed to create gate pass request');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return '#4CAF50';
      case 'pending':
        return '#FF9800';
      case 'rejected':
        return '#f44336';
      case 'active':
        return '#2196F3';
      case 'completed':
        return '#9E9E9E';
      default:
        return '#999';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return '✅';
      case 'pending':
        return '⏳';
      case 'rejected':
        return '❌';
      case 'active':
        return '🚶';
      case 'completed':
        return '🏁';
      default:
        return '📝';
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gate Pass</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.qrButton}
            onPress={() => setShowQRModal(true)}>
            <Text style={styles.qrButtonText}>📱 QR</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setShowCreateModal(true)}>
            <Text style={styles.createButtonText}>+ New</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Gate Passes List */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {gatePasses.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📝</Text>
            <Text style={styles.emptyTitle}>No Gate Passes</Text>
            <Text style={styles.emptySubtitle}>
              You haven't requested any gate passes yet
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => setShowCreateModal(true)}>
              <Text style={styles.emptyButtonText}>Create First Gate Pass</Text>
            </TouchableOpacity>
          </View>
        ) : (
          gatePasses.map((pass) => (
            <View key={pass.id} style={styles.passCard}>
              <View style={styles.passHeader}>
                <Text style={styles.passPurpose}>{pass.purpose}</Text>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(pass.status) },
                  ]}>
                  <Text style={styles.statusIcon}>
                    {getStatusIcon(pass.status)}
                  </Text>
                  <Text style={styles.statusText}>
                    {pass.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={styles.passDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Out:</Text>
                  <Text style={styles.detailValue}>
                    {format(new Date(pass.out_date), 'MMM dd, yyyy')} at{' '}
                    {pass.out_time}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Expected In:</Text>
                  <Text style={styles.detailValue}>
                    {format(new Date(pass.expected_in_date), 'MMM dd, yyyy')} at{' '}
                    {pass.expected_in_time}
                  </Text>
                </View>

                {pass.actual_in_date && pass.actual_in_time && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Actual In:</Text>
                    <Text style={styles.detailValue}>
                      {format(new Date(pass.actual_in_date), 'MMM dd, yyyy')} at{' '}
                      {pass.actual_in_time}
                    </Text>
                  </View>
                )}

                {pass.approved_by && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Approved by:</Text>
                    <Text style={styles.detailValue}>{pass.approved_by}</Text>
                  </View>
                )}

                <Text style={styles.createdAt}>
                  Requested: {format(new Date(pass.created_at), 'MMM dd, yyyy HH:mm')}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* QR Code Modal */}
      <Modal
        visible={showQRModal}
        animationType="slide"
        presentationStyle="pageSheet">
        <ScrollView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Your Gate Pass QR</Text>
            <TouchableOpacity onPress={() => setShowQRModal(false)}>
              <Text style={styles.modalClose}>✕</Text>
            </TouchableOpacity>
          </View>
          <StudentQRCode onClose={() => setShowQRModal(false)} />
        </ScrollView>
      </Modal>

      {/* Create Gate Pass Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create Gate Pass</Text>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Text style={styles.modalClose}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Purpose *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g., Medical emergency, Family visit"
                value={newPass.purpose}
                onChangeText={(text) =>
                  setNewPass({ ...newPass, purpose: text })
                }
                multiline
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Going Out Date *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="YYYY-MM-DD"
                value={newPass.outDate}
                onChangeText={(text) =>
                  setNewPass({ ...newPass, outDate: text })
                }
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Going Out Time *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="HH:MM (24-hour format)"
                value={newPass.outTime}
                onChangeText={(text) =>
                  setNewPass({ ...newPass, outTime: text })
                }
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Expected Return Date *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="YYYY-MM-DD"
                value={newPass.expectedInDate}
                onChangeText={(text) =>
                  setNewPass({ ...newPass, expectedInDate: text })
                }
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Expected Return Time *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="HH:MM (24-hour format)"
                value={newPass.expectedInTime}
                onChangeText={(text) =>
                  setNewPass({ ...newPass, expectedInTime: text })
                }
              />
            </View>

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleCreatePass}>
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
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  qrButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  qrButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  createButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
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
  passCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  passHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  passPurpose: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusIcon: {
    marginRight: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  passDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    textAlign: 'right',
  },
  createdAt: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    fontStyle: 'italic',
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
    fontSize: 24,
    color: '#666',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#fff',
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

