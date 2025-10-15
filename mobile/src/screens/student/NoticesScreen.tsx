import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  Modal,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { Notice } from '../../types';
import { APP_CONFIG } from '../../config/app.config';
import { format } from 'date-fns';

export const NoticesScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'general' | 'urgent' | 'event'>('all');

  const fetchNotices = async () => {
    try {
      const response = await apiService.get<{ data: Notice[] }>(
        APP_CONFIG.ENDPOINTS.NOTICES
      );
      setNotices(response.data);
    } catch (error) {
      console.error('Error fetching notices:', error);
      // Mock data for demo
      setNotices([
        {
          id: 1,
          title: 'Hostel Curfew Update',
          description: 'New curfew timings will be effective from next week. All students must return to hostel by 10:00 PM on weekdays and 11:00 PM on weekends.',
          type: 'urgent',
          target_audience: 'students',
          created_by: 'Campus Manager',
          created_at: '2025-10-15T10:30:00Z',
          expires_at: '2025-10-30T23:59:59Z',
        },
        {
          id: 2,
          title: 'Sports Day Announcement',
          description: 'Annual sports day will be held on October 25th. Registration is now open for all events. Please contact the sports coordinator for more details.',
          type: 'event',
          target_audience: 'all',
          created_by: 'Sports Manager',
          created_at: '2025-10-14T15:20:00Z',
          expires_at: '2025-10-25T23:59:59Z',
        },
        {
          id: 3,
          title: 'Maintenance Schedule',
          description: 'Routine maintenance work will be carried out in Block A on October 20th. Water supply will be interrupted from 9:00 AM to 2:00 PM.',
          type: 'general',
          target_audience: 'students',
          created_by: 'Maintenance Supervisor',
          created_at: '2025-10-13T09:00:00Z',
        },
        {
          id: 4,
          title: 'Laundry Service Update',
          description: 'New laundry pickup schedule: Monday, Wednesday, Friday - 2:00 PM to 4:00 PM. Please have your laundry ready by the pickup time.',
          type: 'general',
          target_audience: 'students',
          created_by: 'Laundry Manager',
          created_at: '2025-10-12T11:00:00Z',
        },
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchNotices();
  };

  const handleNoticePress = (notice: Notice) => {
    setSelectedNotice(notice);
    setShowDetailModal(true);
  };

  const getNoticeTypeColor = (type: string) => {
    switch (type) {
      case 'urgent':
        return '#f44336';
      case 'event':
        return '#2196F3';
      case 'general':
        return '#4CAF50';
      default:
        return '#999';
    }
  };

  const getNoticeTypeIcon = (type: string) => {
    switch (type) {
      case 'urgent':
        return '🚨';
      case 'event':
        return '📅';
      case 'general':
        return '📢';
      default:
        return '📋';
    }
  };

  const isNoticeExpired = (notice: Notice) => {
    if (!notice.expires_at) return false;
    return new Date(notice.expires_at) < new Date();
  };

  const filteredNotices = notices.filter((notice) => {
    if (filter === 'all') return true;
    return notice.type === filter;
  }).filter((notice) => !isNoticeExpired(notice));

  const renderNoticeCard = (notice: Notice) => (
    <TouchableOpacity
      key={notice.id}
      style={[
        styles.noticeCard,
        { borderLeftColor: getNoticeTypeColor(notice.type), borderLeftWidth: 4 },
      ]}
      onPress={() => handleNoticePress(notice)}>
      <View style={styles.noticeHeader}>
        <View style={styles.noticeTypeContainer}>
          <Text style={styles.noticeIcon}>{getNoticeTypeIcon(notice.type)}</Text>
          <View
            style={[
              styles.noticeTypeBadge,
              { backgroundColor: getNoticeTypeColor(notice.type) },
            ]}>
            <Text style={styles.noticeTypeText}>{notice.type.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.noticeDate}>
          {format(new Date(notice.created_at), 'MMM dd, yyyy')}
        </Text>
      </View>

      <Text style={styles.noticeTitle}>{notice.title}</Text>
      <Text style={styles.noticeDescription} numberOfLines={2}>
        {notice.description}
      </Text>

      <View style={styles.noticeFooter}>
        <Text style={styles.noticeAuthor}>By: {notice.created_by}</Text>
        {notice.expires_at && (
          <Text style={styles.noticeExpiry}>
            Expires: {format(new Date(notice.expires_at), 'MMM dd')}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notices</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
            onPress={() => setFilter('all')}>
            <Text
              style={[
                styles.filterTabText,
                filter === 'all' && styles.filterTabTextActive,
              ]}>
              All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'urgent' && styles.filterTabActive]}
            onPress={() => setFilter('urgent')}>
            <Text
              style={[
                styles.filterTabText,
                filter === 'urgent' && styles.filterTabTextActive,
              ]}>
              🚨 Urgent
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'event' && styles.filterTabActive]}
            onPress={() => setFilter('event')}>
            <Text
              style={[
                styles.filterTabText,
                filter === 'event' && styles.filterTabTextActive,
              ]}>
              📅 Events
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'general' && styles.filterTabActive]}
            onPress={() => setFilter('general')}>
            <Text
              style={[
                styles.filterTabText,
                filter === 'general' && styles.filterTabTextActive,
              ]}>
              📢 General
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Notices List */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {filteredNotices.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyTitle}>No Notices</Text>
            <Text style={styles.emptySubtitle}>
              {filter === 'all'
                ? 'No notices available at the moment'
                : `No ${filter} notices available`}
            </Text>
          </View>
        ) : (
          filteredNotices.map(renderNoticeCard)
        )}
      </ScrollView>

      {/* Notice Detail Modal */}
      <Modal
        visible={showDetailModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowDetailModal(false)}>
        {selectedNotice && (
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTypeContainer}>
                <Text style={styles.modalIcon}>
                  {getNoticeTypeIcon(selectedNotice.type)}
                </Text>
                <View
                  style={[
                    styles.modalTypeBadge,
                    { backgroundColor: getNoticeTypeColor(selectedNotice.type) },
                  ]}>
                  <Text style={styles.modalTypeText}>
                    {selectedNotice.type.toUpperCase()}
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setShowDetailModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              <Text style={styles.modalTitle}>{selectedNotice.title}</Text>

              <View style={styles.modalMeta}>
                <View style={styles.modalMetaRow}>
                  <Text style={styles.modalMetaLabel}>Posted by:</Text>
                  <Text style={styles.modalMetaValue}>
                    {selectedNotice.created_by}
                  </Text>
                </View>
                <View style={styles.modalMetaRow}>
                  <Text style={styles.modalMetaLabel}>Date:</Text>
                  <Text style={styles.modalMetaValue}>
                    {format(new Date(selectedNotice.created_at), 'MMMM dd, yyyy HH:mm')}
                  </Text>
                </View>
                {selectedNotice.expires_at && (
                  <View style={styles.modalMetaRow}>
                    <Text style={styles.modalMetaLabel}>Expires:</Text>
                    <Text style={styles.modalMetaValue}>
                      {format(new Date(selectedNotice.expires_at), 'MMMM dd, yyyy')}
                    </Text>
                  </View>
                )}
                <View style={styles.modalMetaRow}>
                  <Text style={styles.modalMetaLabel}>Audience:</Text>
                  <Text style={styles.modalMetaValue}>
                    {selectedNotice.target_audience === 'all'
                      ? 'All Students & Staff'
                      : selectedNotice.target_audience === 'students'
                      ? 'Students Only'
                      : 'Staff Only'}
                  </Text>
                </View>
              </View>

              <View style={styles.modalDescriptionContainer}>
                <Text style={styles.modalDescriptionLabel}>Description:</Text>
                <Text style={styles.modalDescription}>
                  {selectedNotice.description}
                </Text>
              </View>
            </ScrollView>
          </View>
        )}
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#4CAF50',
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 60,
  },
  filterContainer: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
  },
  filterTabActive: {
    backgroundColor: '#4CAF50',
  },
  filterTabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterTabTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  noticeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  noticeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  noticeTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  noticeIcon: {
    fontSize: 24,
  },
  noticeTypeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  noticeTypeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  noticeDate: {
    fontSize: 12,
    color: '#999',
  },
  noticeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  noticeDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  noticeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  noticeAuthor: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  noticeExpiry: {
    fontSize: 12,
    color: '#FF9800',
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modalIcon: {
    fontSize: 32,
  },
  modalTypeBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  modalTypeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  modalClose: {
    fontSize: 28,
    color: '#666',
    fontWeight: '300',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    lineHeight: 32,
  },
  modalMeta: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  modalMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  modalMetaLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  modalMetaValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
    marginLeft: 16,
  },
  modalDescriptionContainer: {
    marginBottom: 20,
  },
  modalDescriptionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  modalDescription: {
    fontSize: 16,
    color: '#555',
    lineHeight: 24,
  },
});

