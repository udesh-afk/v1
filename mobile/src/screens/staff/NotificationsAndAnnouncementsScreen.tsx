import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Modal,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuthStore } from '../../store/auth.store';
import { apiService } from '../../services/api.service';
import { StorageService } from '../../services/storage.service';
import { APP_CONFIG } from '../../config/app.config';
import { colors } from '../../theme/colors';
import { format, formatDistanceToNow } from 'date-fns';
import { theme } from '../../theme/theme';

interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'gate_alert' | 'expired_pass' | 'visitor_request' | 'general';
  created_at: string;
  read: boolean;
}

interface Announcement {
  id: number;
  title: string;
  description: string;
  date: string;
  created_at: string;
}

export const NotificationsAndAnnouncementsScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'notifications' | 'announcements'>('notifications');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const fetchNotifications = async () => {
    try {
      const token = StorageService.get(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
      const isTestMode = token && token.startsWith('test-token-');
      
      if (isTestMode) {
        // Mock data for test mode
        setNotifications([
          {
            id: 1,
            title: 'New Booking Request',
            message: 'A new sports facility booking has been requested',
            type: 'general',
            created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
            read: false,
          },
          {
            id: 2,
            title: 'Facility Maintenance',
            message: 'Basketball court maintenance scheduled for tomorrow',
            type: 'general',
            created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            read: false,
          },
        ]);
        return;
      }

      const response = await apiService.get<{ data: Notification[] }>(
        `${APP_CONFIG.ENDPOINTS.NOTIFICATIONS}`
      );
      setNotifications(response.data);
    } catch (error) {
      console.error('Notifications fetch error:', error);
      // Mock data on error
      setNotifications([
        {
          id: 1,
          title: 'New Booking Request',
          message: 'A new sports facility booking has been requested',
          type: 'general',
          created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          read: false,
        },
      ]);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const token = StorageService.get(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
      const isTestMode = token && token.startsWith('test-token-');
      
      if (isTestMode) {
        // Mock data for test mode
        setAnnouncements([
          {
            id: 1,
            title: 'Sports Facility Update',
            description: 'New sports equipment has been added to the gymnasium. All students are welcome to use the new equipment during regular hours.',
            date: new Date().toISOString(),
            created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 2,
            title: 'Maintenance Schedule',
            description: 'The swimming pool will be closed for maintenance from next Monday to Wednesday.',
            date: new Date().toISOString(),
            created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          },
        ]);
        return;
      }

      const response = await apiService.get<{ data: Announcement[] }>(
        `${APP_CONFIG.ENDPOINTS.NOTICES}?type=announcement`
      );
      setAnnouncements(response.data);
    } catch (error) {
      console.error('Announcements fetch error:', error);
      // Mock data on error
      setAnnouncements([
        {
          id: 1,
          title: 'Sports Facility Update',
          description: 'New sports equipment has been added to the gymnasium.',
          date: new Date().toISOString(),
          created_at: new Date().toISOString(),
        },
      ]);
    }
  };

  useEffect(() => {
    fetchNotifications();
    fetchAnnouncements();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    if (activeTab === 'notifications') {
      fetchNotifications();
    } else {
      fetchAnnouncements();
    }
    setTimeout(() => setRefreshing(false), 1000);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'gate_alert':
        return 'notifications';
      case 'expired_pass':
        return 'warning';
      case 'visitor_request':
        return 'people';
      default:
        return 'notifications-outline';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'gate_alert':
        return '#4CAF50';
      case 'expired_pass':
        return '#F44336';
      case 'visitor_request':
        return '#2196F3';
      default:
        return theme.colors.primary;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Notifications & Announcements</Text>
          </View>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'notifications' && styles.activeTab]}
          onPress={() => setActiveTab('notifications')}>
          <Text style={[styles.tabText, activeTab === 'notifications' && styles.activeTabText]}>
            Notifications
          </Text>
          {notifications.filter(n => !n.read).length > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{notifications.filter(n => !n.read).length}</Text>
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'announcements' && styles.activeTab]}
          onPress={() => setActiveTab('announcements')}>
          <Text style={[styles.tabText, activeTab === 'announcements' && styles.activeTabText]}>
            Announcements
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        {activeTab === 'notifications' ? (
          <>
            {notifications.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="notifications-outline" size={64} color={colors.textSecondary} />
                <Text style={styles.emptyText}>No notifications</Text>
              </View>
            ) : (
              notifications.map((notification) => (
                <TouchableOpacity
                  key={notification.id}
                  style={[
                    styles.notificationCard,
                    !notification.read && styles.notificationCardUnread,
                  ]}
                  onPress={() => {
                    setSelectedNotification(notification);
                    setShowDetailModal(true);
                  }}>
                  <View
                    style={[
                      styles.notificationIcon,
                      { backgroundColor: getNotificationColor(notification.type) + '20' },
                    ]}>
                    <Ionicons
                      name={getNotificationIcon(notification.type)}
                      size={24}
                      color={getNotificationColor(notification.type)}
                    />
                  </View>
                  <View style={styles.notificationContent}>
                    <Text style={styles.notificationTitle}>{notification.title}</Text>
                    <Text style={styles.notificationMessage} numberOfLines={2}>
                      {notification.message}
                    </Text>
                    <Text style={styles.notificationTime}>
                      {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                    </Text>
                  </View>
                  {!notification.read && <View style={styles.unreadDot} />}
                </TouchableOpacity>
              ))
            )}
          </>
        ) : (
          <>
            {announcements.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="megaphone-outline" size={64} color={colors.textSecondary} />
                <Text style={styles.emptyText}>No announcements</Text>
              </View>
            ) : (
              announcements.map((announcement) => (
                <TouchableOpacity
                  key={announcement.id}
                  style={styles.announcementCard}
                  onPress={() => {
                    setSelectedAnnouncement(announcement);
                    setShowDetailModal(true);
                  }}>
                  <View style={styles.announcementIcon}>
                    <Ionicons name="megaphone" size={24} color={theme.colors.primary} />
                  </View>
                  <View style={styles.announcementContent}>
                    <Text style={styles.announcementTitle}>{announcement.title}</Text>
                    <Text style={styles.announcementDescription} numberOfLines={2}>
                      {announcement.description}
                    </Text>
                    <Text style={styles.announcementDate}>
                      {format(new Date(announcement.created_at), 'MMM dd, yyyy')}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </>
        )}
      </ScrollView>

      {/* Detail Modal */}
      <Modal
        visible={showDetailModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDetailModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {activeTab === 'notifications'
                  ? selectedNotification?.title
                  : selectedAnnouncement?.title}
              </Text>
              <TouchableOpacity
                onPress={() => setShowDetailModal(false)}
                style={styles.closeButton}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {activeTab === 'notifications' && selectedNotification ? (
                <>
                  <Text style={styles.modalMessage}>{selectedNotification.message}</Text>
                  <Text style={styles.modalTime}>
                    {format(new Date(selectedNotification.created_at), 'PPpp')}
                  </Text>
                </>
              ) : selectedAnnouncement ? (
                <>
                  <Text style={styles.modalDescription}>{selectedAnnouncement.description}</Text>
                  <Text style={styles.modalTime}>
                    {format(new Date(selectedAnnouncement.created_at), 'PPpp')}
                  </Text>
                </>
              ) : null}
            </ScrollView>
          </View>
        </View>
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
    backgroundColor: '#0A1A3A',
    paddingHorizontal: 24,
    paddingTop: 50,
    paddingBottom: 24,
    alignItems: 'center',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: theme.colors.primary,
  },
  tabText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  badge: {
    backgroundColor: '#F44336',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 8,
    minWidth: 20,
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 60,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 16,
  },
  notificationCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    flexDirection: 'row',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  notificationCardUnread: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },
  notificationIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  notificationTime: {
    fontSize: 12,
    color: colors.textMuted,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.primary,
    alignSelf: 'center',
    marginLeft: 8,
  },
  announcementCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    flexDirection: 'row',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  announcementIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  announcementContent: {
    flex: 1,
  },
  announcementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  announcementDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  announcementDate: {
    fontSize: 12,
    color: colors.textMuted,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  closeButton: {
    padding: 8,
  },
  modalBody: {
    padding: 20,
  },
  modalMessage: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginBottom: 16,
  },
  modalDescription: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginBottom: 16,
  },
  modalTime: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});

