import React, { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useStudentStore } from '../../store/student';
import { Notice } from '../../store/student';

const NoticesList: React.FC = () => {
  const { notices, loading, error, loadNotices, clearError } = useStudentStore();

  useEffect(() => {
    loadNotices();
  }, [loadNotices]);

  useEffect(() => {
    if (error) {
      Alert.alert('Error', error, [{ text: 'OK', onPress: clearError }]);
    }
  }, [error, clearError]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderNotice = ({ item }: { item: Notice }) => (
    <TouchableOpacity style={styles.noticeCard}>
      <View style={styles.noticeHeader}>
        <Text style={styles.title}>{item.title}</Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>PUBLISHED</Text>
        </View>
      </View>
      
      <Text style={styles.body} numberOfLines={3}>
        {item.body}
      </Text>
      
      <View style={styles.noticeFooter}>
        <Text style={styles.publishDate}>
          📅 Published: {formatDate(item.publish_at)}
        </Text>
        {item.expires_at && (
          <Text style={styles.expiryDate}>
            ⏰ Expires: {formatDate(item.expires_at)}
          </Text>
        )}
      </View>

      {item.attachments && item.attachments.length > 0 && (
        <View style={styles.attachmentsContainer}>
          <Text style={styles.attachmentsTitle}>📎 Attachments:</Text>
          {item.attachments.map((attachment) => (
            <Text key={attachment.id} style={styles.attachment}>
              • {attachment.filename}
            </Text>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );

  if (loading.notices) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1E56D9" />
        <Text style={styles.loadingText}>Loading notices...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Active Notices</Text>
      
      {notices.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No active notices</Text>
          <Text style={styles.emptySubtext}>Check back later for updates</Text>
        </View>
      ) : (
        <FlatList
          data={notices}
          keyExtractor={(item) => item.id}
          renderItem={renderNotice}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 16,
    color: '#6B7280',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  listContainer: {
    paddingBottom: 16,
  },
  noticeCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  noticeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  body: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 12,
  },
  noticeFooter: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  publishDate: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  expiryDate: {
    fontSize: 12,
    color: '#F59E0B',
  },
  attachmentsContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  attachmentsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  attachment: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
});

export default NoticesList;
