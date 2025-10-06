import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

export async function registerPushToken(apiBase: string, tokenJwt: string) {
  const { data: expoToken } = await Notifications.getExpoPushTokenAsync({ projectId: Constants.expoConfig?.extra?.eas?.projectId });
  // If you use native FCM/APNs token directly, extract it here instead of Expo token.
  await fetch(`${apiBase}/api/v1/devices/push/register`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${tokenJwt}`, 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ token: expoToken, platform: 'android' })
  });
}
