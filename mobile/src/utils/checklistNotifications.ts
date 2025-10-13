/**
 * Checklist Push Notification Handlers
 * 
 * Handles push notifications for:
 * - New checklist assignments
 * - Reminders (T-60, T-15 minutes)
 * - Manager feedback (sent back for revision)
 * - Approval notifications
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface ChecklistNotificationData {
  type: 'checklist_assigned' | 'checklist_reminder' | 'checklist_sent_back' | 'checklist_approved';
  checklist_id: number;
  title?: string;
  shift?: string;
  reminder_type?: 'T-60' | 'T-15';
  manager_note?: string;
}

/**
 * Handle checklist-related push notifications
 * @param notification - Notification object
 * @param navigation - Navigation object to navigate to screens
 */
export async function handleChecklistNotification(
  notification: Notifications.Notification,
  navigation?: any
) {
  const data = notification.request.content.data as ChecklistNotificationData;

  if (!data || !data.type) return;

  switch (data.type) {
    case 'checklist_assigned':
      await handleChecklistAssigned(data, navigation);
      break;

    case 'checklist_reminder':
      await handleChecklistReminder(data, navigation);
      break;

    case 'checklist_sent_back':
      await handleChecklistSentBack(data, navigation);
      break;

    case 'checklist_approved':
      await handleChecklistApproved(data, navigation);
      break;
  }
}

/**
 * Handle new checklist assignment notification
 */
async function handleChecklistAssigned(data: ChecklistNotificationData, navigation?: any) {
  // Update badge count
  await updateChecklistBadge();

  // Navigate to checklist detail if tapped
  if (navigation && data.checklist_id) {
    navigation.navigate('ChecklistDetail', { checklistId: data.checklist_id });
  }
}

/**
 * Handle checklist reminder notification
 */
async function handleChecklistReminder(data: ChecklistNotificationData, navigation?: any) {
  // Urgent reminder - vibrate
  if (data.reminder_type === 'T-15' && Platform.OS !== 'web') {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '⏰ Urgent: Checklist Due Soon!',
        body: `Your ${data.shift} checklist is due in 15 minutes!`,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: null, // Immediate
    });
  }

  // Navigate to checklist detail if tapped
  if (navigation && data.checklist_id) {
    navigation.navigate('ChecklistDetail', { checklistId: data.checklist_id });
  }
}

/**
 * Handle checklist sent back for revision notification
 */
async function handleChecklistSentBack(data: ChecklistNotificationData, navigation?: any) {
  // Update badge count
  await updateChecklistBadge();

  // Show local notification with manager feedback
  if (data.manager_note) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '📝 Checklist Needs Revision',
        body: data.manager_note,
        sound: true,
      },
      trigger: null,
    });
  }

  // Navigate to checklist detail if tapped
  if (navigation && data.checklist_id) {
    navigation.navigate('ChecklistDetail', { checklistId: data.checklist_id });
  }
}

/**
 * Handle checklist approved notification
 */
async function handleChecklistApproved(data: ChecklistNotificationData, navigation?: any) {
  // Update badge count
  await updateChecklistBadge();

  // Navigate to checklist list if tapped
  if (navigation) {
    navigation.navigate('ChecklistList');
  }
}

/**
 * Update app badge count for pending checklists
 */
export async function updateChecklistBadge() {
  try {
    // Get pending checklist count from store or API
    // For now, we'll just clear the badge
    // In production, fetch actual count
    if (Platform.OS === 'ios') {
      await Notifications.setBadgeCountAsync(0);
    }
  } catch (error) {
    console.error('Failed to update badge:', error);
  }
}

/**
 * Request notification permissions
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === 'granted';
  } catch (error) {
    console.error('Failed to request notification permissions:', error);
    return false;
  }
}

/**
 * Schedule local notification for checklist reminder
 * (Fallback if push notifications fail)
 */
export async function scheduleChecklistReminderLocal(
  checklistId: number,
  title: string,
  reminderTime: Date
) {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '📋 Checklist Reminder',
        body: `Don't forget to complete: ${title}`,
        sound: true,
        data: {
          type: 'checklist_reminder',
          checklist_id: checklistId,
        } as ChecklistNotificationData,
      },
      trigger: reminderTime,
    });
  } catch (error) {
    console.error('Failed to schedule local notification:', error);
  }
}

/**
 * Cancel all checklist notifications
 */
export async function cancelAllChecklistNotifications() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Failed to cancel notifications:', error);
  }
}



