import React, { useEffect } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { useOutPassStore } from '../../../store/outpass';
import { OutPassCard } from '../../../components/outpass/OutPassCard';
import { Text } from '../../../components/outpass/Text';

export function OutPassListScreen(): JSX.Element {
  const { outpasses, loading, error, fetchAll, pendingSync } = useOutPassStore();

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return (
    <View style={{ flex: 1, padding: 16 }}>
      {pendingSync > 0 ? (
        <View style={{ marginBottom: 12, padding: 12, backgroundColor: '#FFE69A', borderRadius: 12 }}>
          <Text variant="caption">Pending Sync: {pendingSync}</Text>
        </View>
      ) : null}

      {error ? (
        <Text variant="body" color="danger" style={{ marginBottom: 12 }}>
          {error}
        </Text>
      ) : null}

      <FlatList
        data={outpasses}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchAll} />}
        renderItem={({ item }) => <OutPassCard outpass={item} />}
        ListEmptyComponent={!loading ? <Text>No out passes yet.</Text> : null}
        contentContainerStyle={{ gap: 12, paddingBottom: 24 }}
      />
    </View>
  );
}
