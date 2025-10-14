import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import {useGateStore} from '../../store/gate';
import {getHostelId} from '../../utils/device';
import type {ApiError} from '../../utils/http';

const VisitorsToday = () => {
  const {
    visitors,
    visitorsWindow,
    fetchingVisitors,
    fetchVisitors,
    allowVisitor,
    denyVisitor,
  } = useGateStore();

  const [processingId, setProcessingId] = useState<number | null>(null);

  useEffect(() => {
    fetchVisitors(getHostelId());
  }, []);

  const handleRefresh = () => {
    fetchVisitors(getHostelId());
  };

  const handleAllow = async (id: number) => {
    setProcessingId(id);
    try {
      await allowVisitor(id, {
        method: 'manual',
        hostel_id: getHostelId(),
      });
      Alert.alert('Success', 'Visitor allowed');
      fetchVisitors(getHostelId());
    } catch (error) {
      const apiError = error as ApiError;
      
      // Check if action was queued offline
      if (apiError.message === 'Offline - queued for retry') {
        Alert.alert(
          '📡 Queued',
          'You are offline. This action will be synced when connection is restored.',
        );
        // Don't refetch when offline - just show the queued message
        return;
      }
      
      if (apiError.code?.includes('E_VISIT_WINDOW')) {
        Alert.alert(
          'Outside Visiting Hours',
          'Visitors can only be allowed during visiting hours (16:00-19:00)',
        );
      } else {
        Alert.alert('Error', apiError.message || 'Failed to allow visitor');
      }
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeny = async (id: number) => {
    Alert.alert('Deny Visitor', 'Are you sure you want to deny this visitor?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Deny',
        style: 'destructive',
        onPress: async () => {
          setProcessingId(id);
          try {
            await denyVisitor(id, {
              hostel_id: getHostelId(),
            });
            Alert.alert('Success', 'Visitor denied');
            fetchVisitors(getHostelId());
          } catch (error) {
            const apiError = error as ApiError;
            
            // Check if action was queued offline
            if (apiError.message === 'Offline - queued for retry') {
              Alert.alert(
                '📡 Queued',
                'You are offline. This action will be synced when connection is restored.',
              );
              return;
            }
            
            Alert.alert('Error', apiError.message || 'Failed to deny visitor');
          } finally {
            setProcessingId(null);
          }
        },
      },
    ]);
  };

  const renderItem = ({item}: {item: (typeof visitors)[0]}) => {
    const canAllow = visitorsWindow?.within_window ?? false;
    const isProcessing = processingId === item.id;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.name || 'Visitor'}</Text>
          {!canAllow && (
            <Text style={styles.windowBadge}>Outside Hours</Text>
          )}
        </View>
        <View style={styles.cardBody}>
          {item.phone && (
            <Text style={styles.cardText}>Phone: {item.phone}</Text>
          )}
          {item.whom_to_meet && (
            <Text style={styles.cardText}>To meet: {item.whom_to_meet}</Text>
          )}
        </View>
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.allowButton,
              (!canAllow || isProcessing) && styles.buttonDisabled,
            ]}
            onPress={() => handleAllow(item.id)}
            disabled={!canAllow || isProcessing}>
            <Text style={styles.actionButtonText}>Allow</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.denyButton,
              isProcessing && styles.buttonDisabled,
            ]}
            onPress={() => handleDeny(item.id)}
            disabled={isProcessing}>
            <Text style={styles.actionButtonText}>Deny</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No visitors scheduled for today</Text>
      <Text style={styles.emptySubtext}>
        Pre-registered visitors will appear here
      </Text>
      {visitorsWindow && (
        <Text style={styles.windowInfo}>
          Visiting Hours: {new Date(visitorsWindow.start).toLocaleTimeString()}{' '}
          - {new Date(visitorsWindow.end).toLocaleTimeString()}
        </Text>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={visitors}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={fetchingVisitors} onRefresh={handleRefresh} />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  windowBadge: {
    backgroundColor: '#EF4444',
    color: '#FFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 12,
    fontWeight: '600',
  },
  cardBody: {
    gap: 4,
    marginBottom: 12,
  },
  cardText: {
    fontSize: 14,
    color: '#666',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  allowButton: {
    backgroundColor: '#10B981',
  },
  denyButton: {
    backgroundColor: '#EF4444',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginBottom: 16,
  },
  windowInfo: {
    fontSize: 14,
    color: '#1E56D9',
    fontWeight: '600',
  },
});

export default VisitorsToday;

