import React, {useEffect} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import {useRectorStore} from '../../store/rector';
import {OfflineBanner} from '../../components/OfflineBanner';

const IncidentTimeline = () => {
  const {
    incidents,
    fetchingIncidents,
    lastError,
    fetchIncidents,
    isOnline,
    offlineQueue,
  } = useRectorStore();

  useEffect(() => {
    fetchIncidents();
  }, []);

  useEffect(() => {
    if (lastError) {
      Alert.alert('Error', lastError);
    }
  }, [lastError]);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'LateReturn':
        return '#F59E0B';
      case 'Security':
        return '#DC2626';
      case 'EmergencyExit':
        return '#EF4444';
      case 'MissedAttendance':
        return '#6B7280';
      default:
        return '#6B7280';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'LateReturn':
        return '⏰';
      case 'Security':
        return '🚨';
      case 'EmergencyExit':
        return '🚪';
      case 'MissedAttendance':
        return '📋';
      default:
        return '⚠️';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return {bg: '#FEE2E2', text: '#DC2626', label: 'Open'};
      case 'acknowledged':
        return {bg: '#FEF3C7', text: '#F59E0B', label: 'Acknowledged'};
      case 'resolved':
        return {bg: '#D1FAE5', text: '#16A34A', label: 'Resolved'};
      default:
        return {bg: '#F3F4F6', text: '#6B7280', label: status};
    }
  };

  const renderItem = ({item}: {item: any}) => {
    const statusBadge = getStatusBadge(item.status);
    const typeColor = getTypeColor(item.type);
    const typeIcon = getTypeIcon(item.type);

    return (
      <TouchableOpacity style={styles.card} activeOpacity={0.7}>
        <View style={styles.cardHeader}>
          <View style={styles.typeContainer}>
            <Text style={styles.typeIcon}>{typeIcon}</Text>
            <Text style={[styles.typeText, {color: typeColor}]}>
              {item.type}
            </Text>
          </View>
          <View
            style={[styles.statusBadge, {backgroundColor: statusBadge.bg}]}>
            <Text style={[styles.statusText, {color: statusBadge.text}]}>
              {statusBadge.label}
            </Text>
          </View>
        </View>

        <Text style={styles.description}>{item.description}</Text>

        <View style={styles.metaContainer}>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Hostel:</Text>
            <Text style={styles.metaValue}>{item.hostel_name}</Text>
          </View>
          {item.student_name && (
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Student:</Text>
              <Text style={styles.metaValue}>{item.student_name}</Text>
            </View>
          )}
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Opened:</Text>
            <Text style={styles.metaValue}>
              {new Date(item.opened_at).toLocaleString()}
            </Text>
          </View>
          {item.closed_at && (
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Closed:</Text>
              <Text style={styles.metaValue}>
                {new Date(item.closed_at).toLocaleString()}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (fetchingIncidents && incidents.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <OfflineBanner isOnline={isOnline} offlineQueue={offlineQueue} />

      {incidents.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No Incidents</Text>
          <Text style={styles.emptyText}>
            No incidents have been reported yet
          </Text>
        </View>
      ) : (
        <FlatList
          data={incidents}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.list}
          refreshing={fetchingIncidents}
          onRefresh={fetchIncidents}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typeIcon: {
    fontSize: 20,
  },
  typeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusBadge: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    color: '#111827',
    marginBottom: 12,
    lineHeight: 20,
  },
  metaContainer: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 12,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  metaLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  metaValue: {
    fontSize: 13,
    fontWeight: '500',
    color: '#111827',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
});

export default IncidentTimeline;

