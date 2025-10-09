import messaging from '@react-native-firebase/messaging';

export async function registerPush(baseUrl: string, token: string) {
  const fcm = await messaging().getToken();
  await fetch(`${baseUrl}/api/v1/devices/register`, {
    method: 'POST',
    headers: { 'Content-Type':'application/json', Authorization:`Bearer ${token}` },
    body: JSON.stringify({ platform: 'android', token: fcm, meta: { app: 'mobile' }})
  }).catch(()=>{});
}