import React, { useEffect } from 'react';
import { FlatList, RefreshControl, View, Button, StyleSheet, Pressable } from 'react-native';
import { useOutPassStore } from '../../../store/outpass';
import { useAuthStore } from '../../../store/auth';
import { OutPassCard } from '../../../components/outpass/OutPassCard';
import { Text } from '../../../components/outpass/Text';

export function OutPassListScreen(): JSX.Element {
  const { outpasses, loading, error, fetchAll, pendingSync } = useOutPassStore();
  const { logout } = useAuthStore();

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text variant="title">Out Passes</Text>
        <Button title="Logout" onPress={logout} />
      </View>
      {pendingSync > 0 ? (
        <View style={styles.syncBanner}>
          <Text variant="caption">Pending Sync: {pendingSync}</Text>
        </View>
      ) : null}

      {error ? (
        <Text variant="body" color="danger" style={styles.errorText}>
          {error}
        </Text>
      ) : null}

      <FlatList
        data={outpasses}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchAll} />}
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate('OutPassDetail', { id: item.id })}>
            <OutPassCard outpass={item} />
          </Pressable>
        )}
        ListEmptyComponent={!loading ? <Text>No out passes yet.</Text> : null}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  syncBanner: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#FFE69A',
    borderRadius: 12,
  },
  errorText: {
    marginBottom: 12,
  },
  listContent: {
    gap: 12,
    paddingBottom: 24,
  },
});
