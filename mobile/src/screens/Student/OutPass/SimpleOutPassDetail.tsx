import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useStudentStore } from '../../../store/student';
import { useRoute, useNavigation } from '@react-navigation/native';

export default function SimpleOutPassDetail() {
  const route = useRoute();
  const navigation = useNavigation<any>();
  const { outpassDetail, loading, error, fetchOutPass } = useStudentStore();
  const { id } = route.params as { id: string };

  useEffect(() => {
    if (id) {
      fetchOutPass(id);
    }
  }, [id]);

  if (loading.outpassDetail) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
        <Text style={styles.loadingText}>Loading details...</Text>
      </View>
    );
  }

  if (error || !outpassDetail) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorTitle}>Failed to Load</Text>
        <Text style={styles.errorText}>{error || 'Out-pass not found'}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => fetchOutPass(id)}
        >
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return '#10B981';
      case 'pending':
        return '#F59E0B';
      case 'rejected':
        return '#EF4444';
      case 'expired':
        return '#6B7280';
      default:
        return '#6B7280';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Status Badge */}
      <View style={[styles.statusBanner, { backgroundColor: `${getStatusColor(outpassDetail.status)}20` }]}>
        <Text style={[styles.statusBadgeText, { color: getStatusColor(outpassDetail.status) }]}>
          {outpassDetail.status.toUpperCase()}
        </Text>
      </View>

      {/* Main Info */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>
            {outpassDetail.reason === 'normal' ? '🚪 Regular Out-Pass' :
             outpassDetail.reason === 'leave' ? '✈️ Leave Out-Pass' :
             '🏥 Medical Out-Pass'}
          </Text>
          {outpassDetail.overnight && (
            <View style={styles.overnightTag}>
              <Text style={styles.overnightText}>🌙 Overnight</Text>
            </View>
          )}
        </View>

        <View style={styles.divider} />

        <InfoRow label="Request ID" value={`#${outpassDetail.id.substring(0, 8)}`} />
        <InfoRow label="Requested On" value={formatDate(outpassDetail.requested_at)} />
        <InfoRow label="Valid Until" value={formatDate(outpassDetail.valid_until)} />
        
        {outpassDetail.decided_at && (
          <InfoRow label="Decided On" value={formatDate(outpassDetail.decided_at)} />
        )}
      </View>

      {/* Student Info */}
      {outpassDetail.student && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Student Information</Text>
          <InfoRow label="Name" value={outpassDetail.student.user.name} />
          <InfoRow label="Email" value={outpassDetail.student.user.email} />
        </View>
      )}

      {/* Hostel Info */}
      {outpassDetail.hostel && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Hostel Information</Text>
          <InfoRow label="Hostel" value={outpassDetail.hostel.name} />
        </View>
      )}

      {/* Reason/Note */}
      {outpassDetail.note && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Additional Details</Text>
          <View style={styles.noteBox}>
            <Text style={styles.noteText}>{outpassDetail.note}</Text>
          </View>
        </View>
      )}

      {/* Decision Info */}
      {outpassDetail.status !== 'pending' && (
        <View style={[
          styles.card,
          outpassDetail.status === 'approved' ? styles.approvedCard :
          outpassDetail.status === 'rejected' ? styles.rejectedCard : {}
        ]}>
          <Text style={styles.sectionTitle}>
            {outpassDetail.status === 'approved' ? '✅ Approved' : '❌ Rejected'}
          </Text>
          {outpassDetail.decision_by && (
            <InfoRow label="Decided By" value={outpassDetail.decision_by} />
          )}
          {outpassDetail.decided_at && (
            <InfoRow label="Decision Date" value={formatDate(outpassDetail.decided_at)} />
          )}
        </View>
      )}

      {/* Action Buttons */}
      {outpassDetail.status === 'pending' && (
        <View style={styles.infoBox}>
          <Text style={styles.infoIcon}>⏳</Text>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Pending Approval</Text>
            <Text style={styles.infoText}>
              Your request is awaiting approval from the warden. You'll be notified once it's reviewed.
            </Text>
          </View>
        </View>
      )}

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>Back to List</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#1E56D9',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  statusBanner: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  statusBadgeText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  overnightTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  overnightText: {
    fontSize: 13,
    color: '#6B7280',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    flex: 2,
    textAlign: 'right',
  },
  noteBox: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#1E56D9',
  },
  noteText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  approvedCard: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#10B981',
  },
  rejectedCard: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#1E56D9',
    marginBottom: 16,
  },
  infoIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E56D9',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: '#1E40AF',
    lineHeight: 18,
  },
  backButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  backButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
});

