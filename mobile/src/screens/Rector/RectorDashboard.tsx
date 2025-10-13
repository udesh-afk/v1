import React, {useEffect} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useNavigation} from '@react-navigation/native';
import type {RectorStackParamList} from '../../navigation/RectorNavigator';
import {useRectorStore} from '../../store/rector';
import {OfflineBanner} from '../../components/OfflineBanner';

type NavigationProp = NativeStackNavigationProp<
  RectorStackParamList,
  'Dashboard'
>;

const RectorDashboard = () => {
  const navigation = useNavigation<NavigationProp>();
  const {
    dashboard,
    fetchingDashboard,
    lastError,
    fetchDashboard,
    isOnline,
    offlineQueue,
  } = useRectorStore();

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
    if (lastError) {
      Alert.alert('Error', lastError);
    }
  }, [lastError]);

  const handleRefresh = () => {
    fetchDashboard();
  };

  if (fetchingDashboard && !dashboard) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={fetchingDashboard}
          onRefresh={handleRefresh}
        />
      }>
      <OfflineBanner isOnline={isOnline} offlineQueue={offlineQueue} />

      <Text style={styles.title}>Executive Dashboard</Text>
      <Text style={styles.subtitle}>Campus-wide overview</Text>

      {/* Occupancy Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Hostel Occupancy</Text>
        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {dashboard?.occupancy.occupied ?? 0}
            </Text>
            <Text style={styles.statLabel}>Occupied</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {dashboard?.occupancy.available ?? 0}
            </Text>
            <Text style={styles.statLabel}>Available</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, styles.primaryColor]}>
              {dashboard?.occupancy.percent ?? 0}%
            </Text>
            <Text style={styles.statLabel}>Occupancy</Text>
          </View>
        </View>
      </View>

      {/* Pending Approvals Card */}
      <TouchableOpacity
        style={[styles.card, styles.actionCard]}
        onPress={() => navigation.navigate('Approvals')}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>Pending Approvals</Text>
            <Text style={styles.cardSubtitle}>
              Median wait: {dashboard?.pending_approvals.median_age_hours ?? 0}
              h
            </Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {dashboard?.pending_approvals.count ?? 0}
            </Text>
          </View>
        </View>
        <Text style={styles.linkText}>Review Approvals →</Text>
      </TouchableOpacity>

      {/* Incidents Card */}
      <TouchableOpacity
        style={[styles.card, styles.actionCard]}
        onPress={() => navigation.navigate('Incidents')}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>Incidents Today</Text>
            <Text style={styles.cardSubtitle}>
              {dashboard?.late_returns_today ?? 0} late returns
            </Text>
          </View>
          <View style={[styles.badge, styles.errorBadge]}>
            <Text style={styles.badgeText}>
              {dashboard?.incidents_today.count ?? 0}
            </Text>
          </View>
        </View>
        <Text style={styles.linkText}>View Timeline →</Text>
      </TouchableOpacity>

      {/* 7-Day Metrics */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Last 7 Days</Text>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Late Returns:</Text>
          <Text style={styles.metricValue}>
            {dashboard?.late_returns_7d ?? 0}
          </Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Auto-Expired (24h):</Text>
          <Text style={styles.metricValue}>
            {dashboard?.auto_expired_24h ?? 0}
          </Text>
        </View>
      </View>

      {/* Hostels Summary */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Hostels Overview</Text>
        {dashboard?.hostels_summary && dashboard.hostels_summary.length > 0 ? (
          dashboard.hostels_summary.map(hostel => (
            <View key={hostel.id} style={styles.hostelRow}>
              <View style={styles.hostelInfo}>
                <Text style={styles.hostelName}>{hostel.name}</Text>
                <Text style={styles.hostelMeta}>
                  {hostel.occupancy_percent}% • {hostel.gender}
                </Text>
              </View>
              <View style={styles.hostelBadges}>
                {hostel.pending_approvals > 0 && (
                  <View style={styles.miniBadge}>
                    <Text style={styles.miniBadgeText}>
                      {hostel.pending_approvals} pending
                    </Text>
                  </View>
                )}
                {hostel.open_incidents > 0 && (
                  <View style={[styles.miniBadge, styles.errorMiniBadge]}>
                    <Text style={styles.miniBadgeText}>
                      {hostel.open_incidents} issues
                    </Text>
                  </View>
                )}
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No hostels configured</Text>
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Reports')}>
          <Text style={styles.actionButtonText}>📊 View Reports</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Settings')}>
          <Text style={styles.actionButtonText}>⚙️ Settings</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  primaryColor: {
    color: '#1E56D9',
  },
  actionCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#1E56D9',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  badge: {
    backgroundColor: '#1E56D9',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  errorBadge: {
    backgroundColor: '#DC2626',
  },
  linkText: {
    color: '#1E56D9',
    fontSize: 16,
    fontWeight: '500',
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  metricLabel: {
    fontSize: 14,
    color: '#4B5563',
  },
  metricValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  hostelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  hostelInfo: {
    flex: 1,
  },
  hostelName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  hostelMeta: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  hostelBadges: {
    flexDirection: 'row',
    gap: 4,
  },
  miniBadge: {
    backgroundColor: '#E0EAFF',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  miniBadgeText: {
    fontSize: 11,
    color: '#1E56D9',
    fontWeight: '500',
  },
  errorMiniBadge: {
    backgroundColor: '#FEE2E2',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 12,
  },
});

export default RectorDashboard;

