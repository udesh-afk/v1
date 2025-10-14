/**
 * Checklist Push Notification Handlers
 * 
 * Handles push notifications for:
 * - New checklist assignments
 * - Reminders (T-60, T-15 minutes)
 * - Manager feedback (sent back for revision)
 * - Approval notifications
 */

import messaging from '@react-native-firebase/messaging';
import { Platform } from 'react-native';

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
 */
export async function handleChecklistNotification(
  data: ChecklistNotificationData,
  navigation?: any
) {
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

async function handleChecklistAssigned(data: ChecklistNotificationData, navigation?: any) {
  if (navigation && data.checklist_id) {
    navigation.navigate('ChecklistDetail', { checklistId: data.checklist_id });
  }
}

async function handleChecklistReminder(data: ChecklistNotificationData, navigation?: any) {
  if (navigation && data.checklist_id) {
    navigation.navigate('ChecklistDetail', { checklistId: data.checklist_id });
  }
}

async function handleChecklistSentBack(data: ChecklistNotificationData, navigation?: any) {
  if (navigation && data.checklist_id) {
    navigation.navigate('ChecklistDetail', { checklistId: data.checklist_id });
  }
}

async function handleChecklistApproved(data: ChecklistNotificationData, navigation?: any) {
  if (navigation) {
    navigation.navigate('ChecklistList');
  }
}

/**
 * Request notification permissions
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;
    
    return enabled;
  } catch (error) {
    console.error('Failed to request notification permissions:', error);
    return false;
  }
}

/**
 * Initialize push notification handlers
 */
export async function initializePushNotifications(navigation?: any) {
  // Request permissions
  await requestNotificationPermissions();

  // Handle foreground messages
  messaging().onMessage(async (remoteMessage) => {
    console.log('FCM foreground message:', remoteMessage);
    if (remoteMessage.data) {
      await handleChecklistNotification(remoteMessage.data as any, navigation);
    }
  });

  // Handle background/quit state messages
  messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    console.log('FCM background message:', remoteMessage);
  });

  // Handle notification open events
  messaging().onNotificationOpenedApp((remoteMessage) => {
    console.log('Notification opened app:', remoteMessage);
    if (remoteMessage.data) {
      handleChecklistNotification(remoteMessage.data as any, navigation);
    }
  });

  // Check if app was opened from quit state via notification
  const initialNotification = await messaging().getInitialNotification();
  if (initialNotification?.data) {
    handleChecklistNotification(initialNotification.data as any, navigation);
  }
}
