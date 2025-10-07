import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useStudentStore } from '../../store/student';

export default function SimpleNoticesList() {
  const { notices, loading, error, loadNotices } = useStudentStore();
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    loadNotices();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadNotices();
    setRefreshing(false);
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const renderNotice = ({ item }: any) => {
    const isExpanded = expandedId === item.id;
    const publishDate = new Date(item.publish_at);
    const isNew = (Date.now() - publishDate.getTime()) < 7 * 24 * 60 * 60 * 1000; // 7 days

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => toggleExpand(item.id)}
        activeOpacity={0.7}
      >
        {isNew && (
          <View style={styles.newBadge}>
            <Text style={styles.newBadgeText}>NEW</Text>
          </View>
        )}

        <View style={styles.cardHeader}>
          <Text style={styles.title} numberOfLines={isExpanded ? undefined : 2}>
            {item.title}
          </Text>
          <Text style={styles.date}>
            {publishDate.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </Text>
        </View>

        <Text
          style={styles.body}
          numberOfLines={isExpanded ? undefined : 3}
        >
          {item.body}
        </Text>

        {item.audience && (
          <View style={styles.audienceBadge}>
            <Text style={styles.audienceText}>📢 {item.audience}</Text>
          </View>
        )}

        {item.attachments && item.attachments.length > 0 && (
          <View style={styles.attachmentsContainer}>
            <Text style={styles.attachmentsLabel}>📎 Attachments:</Text>
            {item.attachments.map((attachment: any, index: number) => (
              <Text key={index} style={styles.attachmentItem}>
                • {attachment.filename}
              </Text>
            ))}
          </View>
        )}

        {item.expires_at && (
          <Text style={styles.expiryText}>
            Expires: {new Date(item.expires_at).toLocaleDateString()}
          </Text>
        )}

        <View style={styles.expandIndicator}>
          <Text style={styles.expandText}>
            {isExpanded ? 'Tap to collapse ▲' : 'Tap to read more ▼'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading.notices && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
        <Text style={styles.loadingText}>Loading notices...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notices & Announcements</Text>
        <Text style={styles.headerSubtitle}>
          {notices.length} notice{notices.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
        </View>
      )}

      <FlatList
        data={notices}
        renderItem={renderNotice}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#1E56D9']}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📢</Text>
            <Text style={styles.emptyTitle}>No Notices</Text>
            <Text style={styles.emptyText}>
              There are no active notices at the moment.
              Pull down to refresh.
            </Text>
          </View>
        }
        contentContainerStyle={notices.length === 0 ? styles.emptyList : styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  errorBanner: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 8,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 14,
  },
  list: {
    padding: 16,
  },
  emptyList: {
    flexGrow: 1,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    position: 'relative',
  },
  newBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  newBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardHeader: {
    marginBottom: 12,
    paddingRight: 60,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  date: {
    fontSize: 12,
    color: '#6B7280',
  },
  body: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
    marginBottom: 12,
  },
  audienceBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 12,
  },
  audienceText: {
    fontSize: 12,
    color: '#6B7280',
  },
  attachmentsContainer: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  attachmentsLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  attachmentItem: {
    fontSize: 13,
    color: '#6B7280',
    marginLeft: 8,
    marginBottom: 4,
  },
  expiryText: {
    fontSize: 12,
    color: '#F59E0B',
    marginBottom: 8,
  },
  expandIndicator: {
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  expandText: {
    fontSize: 12,
    color: '#1E56D9',
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
});

