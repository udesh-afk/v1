import React, {useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useNavigation} from '@react-navigation/native';
import type {GuardStackParamList} from '../../navigation/GuardNavigator';
import {useGateStore} from '../../store/gate';
import {getHostelId, stopHeartbeat} from '../../utils/device';
import {OfflineBanner} from '../../components/OfflineBanner';

type NavigationProp = NativeStackNavigationProp<GuardStackParamList, 'GateHome'>;

const GateHome = () => {
  const navigation = useNavigation<NavigationProp>();
  const {
    outpasses,
    visitors,
    fetchingOutpasses,
    fetchingVisitors,
    lastError,
    fetchOutpasses,
    fetchVisitors,
    startHeartbeat,
  } = useGateStore();

  // Combined loading state for global spinner
  const loading = fetchingOutpasses || fetchingVisitors;

  useEffect(() => {
    const hostelId = getHostelId();
    fetchOutpasses(hostelId);
    fetchVisitors(hostelId);
    startHeartbeat(hostelId);

    // Cleanup on unmount
    return () => {
      stopHeartbeat();
    };
  }, []);

  useEffect(() => {
    if (lastError) {
      Alert.alert('Error', lastError);
    }
  }, [lastError]);

  return (
    <View style={styles.container}>
      <OfflineBanner />
      <Text style={styles.title}>Guard Gate Control</Text>

      {/* Stat Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{outpasses.length}</Text>
          <Text style={styles.statLabel}>Out-Passes Today</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{visitors.length}</Text>
          <Text style={styles.statLabel}>Visitors Today</Text>
        </View>
      </View>

      {/* Main Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={() => navigation.navigate('GateOut')}
          disabled={loading}>
          <Text style={styles.buttonText}>Record OUT</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={() => navigation.navigate('GateIn')}
          disabled={loading}>
          <Text style={styles.buttonText}>Record IN</Text>
        </TouchableOpacity>
      </View>

      {/* Secondary Links */}
      <View style={styles.linksContainer}>
        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => navigation.navigate('OutPassesToday')}>
          <Text style={styles.linkText}>View Today's Out-Passes →</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => navigation.navigate('VisitorsToday')}>
          <Text style={styles.linkText}>View Today's Visitors →</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => navigation.navigate('SecurityIncident')}>
          <Text style={[styles.linkText, styles.incidentLink]}>
            🚨 Report Security Incident →
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => navigation.navigate('ChecklistList')}>
          <Text style={styles.linkText}>📋 My Checklists →</Text>
        </TouchableOpacity>
      </View>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E56D9" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 20,
    marginHorizontal: 5,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1E56D9',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
  actionsContainer: {
    marginBottom: 30,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: '#1E56D9',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  linksContainer: {
    marginTop: 20,
  },
  linkButton: {
    paddingVertical: 12,
  },
  linkText: {
    color: '#1E56D9',
    fontSize: 16,
  },
  incidentLink: {
    color: '#EF4444',
    fontWeight: '600',
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
});

export default GateHome;

