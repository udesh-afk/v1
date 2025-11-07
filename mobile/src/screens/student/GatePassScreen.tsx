import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  Modal,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { GatePass } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { format } from 'date-fns';
import { StudentQRCode, StatusBadge, FormInput, CustomDatePicker, Card, CardContent, GatePassSkeleton, EmptyState } from '../../components';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { theme } from '../../theme/theme';
import { hapticService } from '../../services/haptic.service';
import { validateGatePass, sanitizeText } from '../../utils/validation';
import { errorHandler } from '../../utils/errorHandler';

export const GatePassScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [gatePasses, setGatePasses] = useState<GatePass[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [newPass, setNewPass] = useState({
    purpose: '',
    outDate: new Date(),
    outTime: new Date(),
    expectedInDate: new Date(),
    expectedInTime: new Date(),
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
    // Validate gate pass
    const validation = validateGatePass(
      newPass.purpose,
      newPass.outDate,
      newPass.outTime,
      newPass.expectedInDate,
      newPass.expectedInTime
    );
    
    if (!validation.isValid) {
      hapticService.onError();
      Alert.alert('Validation Error', validation.error || 'Please check your input');
      return;
    }

    try {
      await apiService.post(APP_CONFIG.ENDPOINTS.GATE_PASSES, {
        purpose: sanitizeText(newPass.purpose),
        out_date: newPass.outDate.toISOString().split('T')[0],
        out_time: newPass.outTime.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }),
        expected_in_date: newPass.expectedInDate.toISOString().split('T')[0],
        expected_in_time: newPass.expectedInTime.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }),
      });

      hapticService.onSuccess();
      Alert.alert('Success', 'Gate pass request submitted successfully');
      setShowCreateModal(false);
      setNewPass({
        purpose: '',
        outDate: new Date(),
        outTime: new Date(),
        expectedInDate: new Date(),
        expectedInTime: new Date(),
      });
      fetchGatePasses();
    } catch (err) {
      hapticService.onError();
      const errorDetails = errorHandler.handleError(err);
      Alert.alert('Error', errorDetails.message);
    }
  };


  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            hapticService.onButtonPress();
            navigation.goBack();
          }}
          accessibilityRole="button"
          accessibilityLabel="Back"
          accessibilityHint="Double tap to go back">
          <Ionicons name="arrow-back" size={20} color={theme.colors.white} accessibilityRole="image" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} accessibilityRole="header">Gate Pass</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => {
              hapticService.onButtonPress();
              setShowQRModal(true);
            }}
            accessibilityRole="button"
            accessibilityLabel="Show QR Code"
            accessibilityHint="Double tap to view your QR code">
            <Ionicons name="qr-code-outline" size={18} color={theme.colors.white} accessibilityRole="image" />
            <Text style={styles.iconButtonText}>QR</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => {
              hapticService.onButtonPress();
              setShowCreateModal(true);
            }}
            accessibilityRole="button"
            accessibilityLabel="Create new gate pass"
            accessibilityHint="Double tap to create a new gate pass request">
              <Ionicons name="add" size={18} color={theme.colors.primary} accessibilityRole="image" />
              <Text style={styles.createButtonText}>New</Text>
            </TouchableOpacity>
        </View>
      </View>

      {/* Gate Passes List */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {loading ? (
          <GatePassSkeleton count={3} />
        ) : gatePasses.length === 0 ? (
          <EmptyState
            variant="no-data"
            title="No Gate Passes"
            subtitle="You haven't requested any gate passes yet"
            actionLabel="Create First Gate Pass"
            actionIcon="add"
            onActionPress={() => setShowCreateModal(true)}
          />
        ) : (
          gatePasses.map((pass) => (
            <Card key={pass.id} style={styles.passCard} variant="default">
              <CardContent>
                {/* Title/Purpose */}
                <Text style={styles.passTitle}>{pass.purpose || 'Gate Pass Request'}</Text>
                
                <View style={styles.passHeader}>
                  {/* Unique ID if available */}
                  {(pass as any).unique_id && (
                    <View style={styles.passInfo}>
                      <Text style={styles.passLabel}>Unique ID:</Text>
                      <Text style={styles.passValue}>{(pass as any).unique_id}</Text>
                    </View>
                  )}
                  {/* Status on right side */}
                  <StatusBadge
                    status={pass.status}
                    size="small"
                    variant="filled"
                  />
                </View>

                <View style={styles.passDetails}>
                  <View style={styles.detailRow}>
                    <Ionicons name="log-out-outline" size={16} color={theme.colors.textSecondary} />
                    <Text style={styles.detailLabel}>Out:</Text>
                    <Text style={styles.detailValue}>
                      {format(new Date(pass.out_date), 'MMM dd, yyyy')} at{' '}
                      {pass.out_time}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Ionicons name="log-in-outline" size={16} color={theme.colors.textSecondary} />
                    <Text style={styles.detailLabel}>Expected In:</Text>
                    <Text style={styles.detailValue}>
                      {format(new Date(pass.expected_in_date), 'MMM dd, yyyy')} at{' '}
                      {pass.expected_in_time}
                    </Text>
                  </View>

                  {pass.actual_in_date && pass.actual_in_time && (
                    <View style={styles.detailRow}>
                      <Ionicons name="checkmark-circle-outline" size={16} color={theme.colors.success} />
                      <Text style={styles.detailLabel}>Actual In:</Text>
                      <Text style={styles.detailValue}>
                        {format(new Date(pass.actual_in_date), 'MMM dd, yyyy')} at{' '}
                        {pass.actual_in_time}
                      </Text>
                    </View>
                  )}

                  {pass.approved_by && (
                    <View style={styles.detailRow}>
                      <Ionicons name="person-outline" size={16} color={theme.colors.textSecondary} />
                      <Text style={styles.detailLabel}>Approved by:</Text>
                      <Text style={styles.detailValue}>{pass.approved_by}</Text>
                    </View>
                  )}

                  <View style={styles.detailRow}>
                    <Ionicons name="time-outline" size={16} color={theme.colors.textMuted} />
                    <Text style={styles.createdAt}>
                      Requested: {format(new Date(pass.created_at), 'MMM dd, yyyy HH:mm')}
                    </Text>
                  </View>
                </View>
              </CardContent>
            </Card>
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
            <TouchableOpacity onPress={() => {
              hapticService.onButtonPress();
              setShowQRModal(false);
            }}>
              <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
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
            <TouchableOpacity onPress={() => {
              hapticService.onButtonPress();
              setShowCreateModal(false);
            }}>
              <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <FormInput
              label="Purpose"
              value={newPass.purpose}
              onChangeText={(text) =>
                setNewPass({ ...newPass, purpose: text })
              }
              placeholder="e.g., Medical emergency, Family visit"
              multiline
              numberOfLines={3}
              required
              variant="outlined"
            />

            <CustomDatePicker
              label="Going Out Date"
              value={newPass.outDate}
              onChange={(date) => setNewPass({ ...newPass, outDate: date })}
              placeholder="Select date"
              mode="date"
              required
            />

            <CustomDatePicker
              label="Going Out Time"
              value={newPass.outTime}
              onChange={(date) => setNewPass({ ...newPass, outTime: date })}
              placeholder="Select time"
              mode="time"
              required
            />

            <CustomDatePicker
              label="Expected Return Date"
              value={newPass.expectedInDate}
              onChange={(date) => setNewPass({ ...newPass, expectedInDate: date })}
              placeholder="Select date"
              mode="date"
              required
            />

            <CustomDatePicker
              label="Expected Return Time"
              value={newPass.expectedInTime}
              onChange={(date) => setNewPass({ ...newPass, expectedInTime: date })}
              placeholder="Select time"
              mode="time"
              required
            />

            <TouchableOpacity
              style={styles.submitButton}
              onPress={() => {
                hapticService.onButtonPress();
                handleCreatePass();
              }}>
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
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.lg,
    paddingTop: theme.spacing.xl * 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    padding: theme.spacing.sm,
  },
  backButtonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
  headerTitle: {
    color: theme.colors.white,
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
  },
  headerActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  iconButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
  },
  iconButtonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.white,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
  },
  createButtonText: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
  content: {
    flex: 1,
    padding: theme.spacing.md,
  },
  passCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.small,
  },
  passTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  passHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  passInfo: {
    flex: 1,
  },
  passLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.xs,
  },
  passValue: {
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    fontWeight: theme.fontWeight.medium,
  },
  passPurpose: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  passDetails: {
    gap: theme.spacing.xs,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  detailLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeight.medium,
    marginLeft: theme.spacing.xs,
    minWidth: 80,
  },
  detailValue: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.text,
    flex: 1,
    marginLeft: theme.spacing.xs,
  },
  createdAt: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textMuted,
    marginTop: theme.spacing.xs,
    fontStyle: 'italic',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.card,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    paddingTop: theme.spacing.xl * 2,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  modalTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  modalContent: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  inputGroup: {
    marginBottom: theme.spacing.lg,
  },
  inputLabel: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  textInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    backgroundColor: theme.colors.white,
  },
  submitButton: {
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    marginTop: theme.spacing.lg,
  },
  submitButtonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
});

