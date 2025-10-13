import React, {useEffect} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {useRectorStore} from '../../store/rector';
import {OfflineBanner} from '../../components/OfflineBanner';

const RectorReports = () => {
  const {
    analytics,
    fetchingAnalytics,
    lastError,
    fetchAnalytics,
    isOnline,
    offlineQueue,
  } = useRectorStore();

  useEffect(() => {
    fetchAnalytics();
  }, []);

  useEffect(() => {
    if (lastError) {
      Alert.alert('Error', lastError);
    }
  }, [lastError]);

  if (fetchingAnalytics && !analytics) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <OfflineBanner isOnline={isOnline} offlineQueue={offlineQueue} />

      <Text style={styles.title}>Reports & Analytics</Text>

      {/* Approval Turnaround */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Approval Turnaround (Last 7 Days)</Text>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Average:</Text>
          <Text style={styles.metricValue}>
            {analytics?.approval_turnaround.avg_hours ?? 0}h
          </Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Median:</Text>
          <Text style={styles.metricValue}>
            {analytics?.approval_turnaround.median_hours ?? 0}h
          </Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Total Decisions:</Text>
          <Text style={styles.metricValue}>
            {analytics?.approval_turnaround.total_decisions ?? 0}
          </Text>
        </View>
      </View>

      {/* Incident Categories */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Incident Categories (Last 30 Days)
        </Text>
        {analytics?.incident_categories &&
        Object.keys(analytics.incident_categories).length > 0 ? (
          Object.entries(analytics.incident_categories).map(([type, count]) => (
            <View key={type} style={styles.metricRow}>
              <Text style={styles.metricLabel}>{type}:</Text>
              <Text style={styles.metricValue}>{count}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No incidents recorded</Text>
        )}
      </View>

      {/* Occupancy Trend */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Occupancy Trend</Text>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Current:</Text>
          <Text style={[styles.metricValue, styles.primaryColor]}>
            {analytics?.occupancy_trend.current ?? 0}%
          </Text>
        </View>
        {analytics?.occupancy_trend.previous_month && (
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Previous Month:</Text>
            <Text style={styles.metricValue}>
              {analytics.occupancy_trend.previous_month}%
            </Text>
          </View>
        )}
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoText}>
          💡 Download detailed reports from the web portal for comprehensive
          analysis
        </Text>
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
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  metricLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  metricValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  primaryColor: {
    color: '#1E56D9',
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 12,
  },
  infoCard: {
    backgroundColor: '#E0EAFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  infoText: {
    fontSize: 14,
    color: '#1E56D9',
    lineHeight: 20,
  },
});

export default RectorReports;

