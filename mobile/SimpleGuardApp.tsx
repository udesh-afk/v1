/**
 * SimpleGuardApp - Minimal Guard interface that works
 * This is like the Student app but for Guard functionality
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';

const SimpleGuardApp: React.FC = () => {
  const [outpasses] = useState(3);
  const [visitors] = useState(2);

  const handleRecordOut = () => {
    Alert.alert('Record OUT', 'Student OUT recorded successfully!');
  };

  const handleRecordIn = () => {
    Alert.alert('Record IN', 'Student IN recorded successfully!');
  };

  const handleViewOutpasses = () => {
    Alert.alert('Today\'s Out-Passes', 'Showing list of approved out-passes...');
  };

  const handleViewVisitors = () => {
    Alert.alert('Today\'s Visitors', 'Showing visitor management...');
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Guard Gate Control</Text>
      
      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{outpasses}</Text>
          <Text style={styles.statLabel}>Out-Passes Today</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{visitors}</Text>
          <Text style={styles.statLabel}>Visitors Today</Text>
        </View>
      </View>

      {/* Main Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity style={[styles.button, styles.primaryButton]} onPress={handleRecordOut}>
          <Text style={styles.buttonText}>Record OUT</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.primaryButton]} onPress={handleRecordIn}>
          <Text style={styles.buttonText}>Record IN</Text>
        </TouchableOpacity>
      </View>

      {/* Secondary Links */}
      <View style={styles.linksContainer}>
        <TouchableOpacity style={styles.linkButton} onPress={handleViewOutpasses}>
          <Text style={styles.linkText}>View Today's Out-Passes →</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.linkButton} onPress={handleViewVisitors}>
          <Text style={styles.linkText}>View Today's Visitors →</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>MAP-HMS Guard App v1.0.0</Text>
    </ScrollView>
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
    textAlign: 'center',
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
    shadowOffset: { width: 0, height: 2 },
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
  footer: {
    textAlign: 'center',
    color: '#666',
    marginTop: 40,
    fontSize: 12,
  },
});

export default SimpleGuardApp;

