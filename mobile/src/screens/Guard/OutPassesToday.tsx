import React, {useEffect} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import {useGateStore} from '../../store/gate';
import {getHostelId} from '../../utils/device';

const OutPassesToday = () => {
  const {outpasses, fetchingOutpasses, fetchOutpasses} = useGateStore();

  useEffect(() => {
    fetchOutpasses(getHostelId());
  }, []);

  const handleRefresh = () => {
    fetchOutpasses(getHostelId());
  };

  const renderItem = ({item}: {item: (typeof outpasses)[0]}) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>Out-Pass #{item.id}</Text>
        <Text style={styles.badge}>{item.status}</Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardText}>Student ID: {item.student_id}</Text>
        <Text style={styles.cardText}>
          Valid: {new Date(item.start_at).toLocaleTimeString()} -{' '}
          {new Date(item.return_by).toLocaleTimeString()}
        </Text>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No approved out-passes for today</Text>
      <Text style={styles.emptySubtext}>
        Approved out-passes will appear here
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={outpasses}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={fetchingOutpasses} onRefresh={handleRefresh} />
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
  badge: {
    backgroundColor: '#10B981',
    color: '#FFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 12,
    fontWeight: '600',
  },
  cardBody: {
    gap: 4,
  },
  cardText: {
    fontSize: 14,
    color: '#666',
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
  },
});

export default OutPassesToday;

