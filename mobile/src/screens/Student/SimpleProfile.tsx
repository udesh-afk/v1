import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useStudentStore } from '../../store/student';
import { useAuthStore } from '../../store/auth';

export default function SimpleProfile() {
  const { profile, loading, error, fetchProfile } = useStudentStore();
  const { logout, user } = useAuthStore();

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => logout(),
        },
      ]
    );
  };

  if (loading.profile) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  const profileData = profile || user;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {profileData?.name?.charAt(0)?.toUpperCase() || 'S'}
          </Text>
        </View>
        <Text style={styles.name}>{profileData?.name || 'Student'}</Text>
        <Text style={styles.email}>{profileData?.email || 'No email'}</Text>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
        </View>
      )}

      {/* Personal Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>
        <View style={styles.card}>
          <InfoRow label="Student ID" value={profileData?.student_uid || 'N/A'} />
          <InfoRow label="Roll Number" value={profileData?.roll_no || 'N/A'} />
          <InfoRow label="Program" value={profileData?.program || 'N/A'} />
          <InfoRow label="Year of Study" value={profileData?.year_of_study?.toString() || 'N/A'} />
          {profileData?.phone && <InfoRow label="Phone" value={profileData.phone} />}
        </View>
      </View>

      {/* Hostel Information */}
      {(profileData?.hostel_name || profileData?.room_number) && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hostel Information</Text>
          <View style={styles.card}>
            {profileData?.hostel_name && (
              <InfoRow label="Hostel" value={profileData.hostel_name} />
            )}
            {profileData?.room_number && (
              <InfoRow label="Room Number" value={profileData.room_number} />
            )}
            {profileData?.bed_code && (
              <InfoRow label="Bed" value={profileData.bed_code} />
            )}
          </View>
        </View>
      )}

      {/* Guardian Information */}
      {profileData?.guardian && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Guardian Information</Text>
          <View style={styles.card}>
            {profileData.guardian.name && (
              <InfoRow label="Name" value={profileData.guardian.name} />
            )}
            {profileData.guardian.phone && (
              <InfoRow label="Phone" value={profileData.guardian.phone} />
            )}
            {profileData.guardian.relation && (
              <InfoRow label="Relation" value={profileData.guardian.relation} />
            )}
          </View>
        </View>
      )}

      {/* Actions */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={() => fetchProfile()}
        >
          <Text style={styles.refreshButtonText}>🔄 Refresh Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* App Info */}
      <View style={styles.appInfo}>
        <Text style={styles.appInfoText}>MAP-HMS Mobile v1.0.0</Text>
        <Text style={styles.appInfoText}>Hostel Management System</Text>
      </View>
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
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1E56D9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#6B7280',
  },
  errorBanner: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 14,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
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
  refreshButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  refreshButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#EF4444',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 24,
    opacity: 0.6,
  },
  appInfoText: {
    fontSize: 12,
    color: '#6B7280',
  },
});

