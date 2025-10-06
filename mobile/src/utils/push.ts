import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

let currentPushToken: string | null = null;

export async function registerPushToken(apiBase: string, tokenJwt: string): Promise<void> {
  try {
    const { data: expoToken } = await Notifications.getExpoPushTokenAsync({ 
      projectId: Constants.expoConfig?.extra?.eas?.projectId 
    });
    
    currentPushToken = expoToken;
    
    const response = await fetch(`${apiBase}/api/v1/devices/push/register`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${tokenJwt}`, 
        'Content-Type': 'application/json', 
        'Accept': 'application/json' 
      },
      body: JSON.stringify({ 
        token: expoToken, 
        platform: Platform.OS 
      })
    });

    if (!response.ok) {
      throw new Error(`Push registration failed: ${response.status}`);
    }

    console.log('Push token registered successfully');
  } catch (error) {
    console.error('Failed to register push token:', error);
    throw error;
  }
}

export async function unregisterPushToken(apiBase: string, tokenJwt: string): Promise<void> {
  if (!currentPushToken) {
    return;
  }

  try {
    const response = await fetch(`${apiBase}/api/v1/devices/push/${encodeURIComponent(currentPushToken)}`, {
      method: 'DELETE',
      headers: { 
        'Authorization': `Bearer ${tokenJwt}`, 
        'Accept': 'application/json' 
      }
    });

    if (!response.ok) {
      throw new Error(`Push unregistration failed: ${response.status}`);
    }

    console.log('Push token unregistered successfully');
    currentPushToken = null;
  } catch (error) {
    console.error('Failed to unregister push token:', error);
    // Don't throw - unregistration failure shouldn't block logout
  }
}

export function getCurrentPushToken(): string | null {
  return currentPushToken;
}
