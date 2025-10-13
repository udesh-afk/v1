import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import {useStudentStore} from '../../store/student';
import {useAuthStore} from '../../store/auth';

const Profile: React.FC = () => {
  const {fetchProfile, profile, loading} = useStudentStore();
  const {user} = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const [qrValue, setQrValue] = useState<string | null>(null);
  const [isRegeneratingQR, setIsRegeneratingQR] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchProfile();
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh profile');
    } finally {
      setRefreshing(false);
    }
  };

  const handleReportIssue = () => {
    Alert.alert(
      'Report Issue',
      'This will open the ticket creation form. For now, please contact your warden directly.',
      [{text: 'OK'}]
    );
  };

  if (loading && !profile) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Profile not found</Text>
      </View>
    );
  }

  const regenerateQR = () => {
    if (!profile?.student_uid) {
      return;
    }

    setIsRegeneratingQR(true);

    const payload = {
      student_uid: profile.student_uid,
      student_id: profile.id,
      hostel_id: profile.hostel_id,
      hostel_name: profile.hostel_name,
      generated_at: new Date().toISOString(),
      session: `${profile.student_uid}-${Date.now()}`,
    };

    setQrValue(JSON.stringify(payload));

    setTimeout(() => {
      setIsRegeneratingQR(false);
    }, 400);
  };

  useEffect(() => {
    regenerateQR();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Image
            source={{
              uri: profile.photo_url || 'https://via.placeholder.com/100x100?text=Photo',
            }}
            style={styles.avatar}
          />
        </View>
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.studentId}>{profile.student_uid}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Full Name</Text>
          <Text style={styles.infoValue}>{profile.name}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Student UID</Text>
          <Text style={styles.infoValue}>{profile.student_uid}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Roll Number</Text>
          <Text style={styles.infoValue}>{profile.roll_no || 'Not assigned'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Program</Text>
          <Text style={styles.infoValue}>{profile.program || 'Not specified'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Year of Study</Text>
          <Text style={styles.infoValue}>{profile.year_of_study || 'Not specified'}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue}>{profile.email}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Phone</Text>
          <Text style={styles.infoValue}>{profile.phone || 'Not provided'}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Accommodation</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Hostel</Text>
          <Text style={styles.infoValue}>{profile.hostel_name || 'Not allocated'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Room</Text>
          <Text style={styles.infoValue}>{profile.room_number || 'Not allocated'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Bed</Text>
          <Text style={styles.infoValue}>{profile.bed_code || 'Not allocated'}</Text>
        </View>
      </View>

      {profile.guardian && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Guardian Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Name</Text>
            <Text style={styles.infoValue}>{profile.guardian.name || 'Not provided'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone</Text>
            <Text style={styles.infoValue}>{profile.guardian.phone || 'Not provided'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Relation</Text>
            <Text style={styles.infoValue}>{profile.guardian.relation || 'Not specified'}</Text>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <TouchableOpacity style={styles.reportButton} onPress={handleReportIssue}>
          <Text style={styles.reportButtonText}>Report Issue</Text>
        </TouchableOpacity>
      </View>

      {profile.student_uid && qrValue ? (
        <View style={[styles.section, styles.qrSection]}>
          <Text style={styles.sectionTitle}>Gate QR Code</Text>
          <Text style={styles.qrHint}>
            Guards will scan this QR at the gate. The code regenerates every refresh.
          </Text>
          <View style={styles.qrCard}>
            <View style={styles.qrCodeContainer} accessible accessibilityLabel="Student QR code">
              <QRCode
                value={qrValue}
                size={200}
                backgroundColor="#FFFFFF"
                color="#111827"
              />
            </View>
            <Text style={styles.qrCaption}>{profile.student_uid}</Text>

            <TouchableOpacity
              style={[styles.qrRefreshButton, isRegeneratingQR && styles.qrRefreshButtonDisabled]}
              onPress={regenerateQR}
              disabled={isRegeneratingQR}
              accessibilityRole="button"
              accessibilityLabel="Refresh QR code"
            >
              <Text style={styles.qrRefreshButtonText}>
                {isRegeneratingQR ? 'Refreshing...' : 'Refresh QR Code'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.qrFooterText}>
              Updated {new Date().toLocaleTimeString()} · Do not share screenshots
            </Text>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
  },
  header: {
    backgroundColor: '#fff',
    padding: 30,
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarContainer: {
    marginBottom: 15,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E3F2FD',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  studentId: {
    fontSize: 16,
    color: '#666',
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    flex: 2,
    textAlign: 'right',
  },
  reportButton: {
    backgroundColor: '#1E56D9',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignItems: 'center',
  },
  reportButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  qrSection: {
    alignItems: 'center',
  },
  qrHint: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 18,
  },
  qrCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    width: '100%',
  },
  qrCodeContainer: {
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    elevation: 2,
  },
  qrCaption: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    letterSpacing: 2,
  },
  qrRefreshButton: {
    marginTop: 20,
    backgroundColor: '#1E56D9',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  qrRefreshButtonDisabled: {
    opacity: 0.5,
  },
  qrRefreshButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  qrFooterText: {
    marginTop: 12,
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
});

export default Profile;
