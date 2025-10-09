import AsyncStorage from '@react-native-async-storage/async-storage';

let heartbeatInterval: NodeJS.Timeout | null = null;

// Generate a simple device UUID for demo purposes
const generateDeviceUuid = (): string => {
  return 'demo-device-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
};

export const getDeviceUuid = (): string | null => {
  // For demo purposes, always return a device UUID
  return generateDeviceUuid();
};

export const getHostelId = (): number => {
  // Default hostel ID for demo
  return 1;
};

export const startHeartbeat = async (
  hostelId: number,
  heartbeatFn: (payload: {device_uuid: string; hostel_id: number}) => Promise<void>,
): void => {
  const deviceUuid = getDeviceUuid();
  if (!deviceUuid) {
    console.warn('Device UUID not configured, skipping heartbeat');
    return;
  }

  // Clear existing interval
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
  }

  // Send initial heartbeat
  try {
    await heartbeatFn({device_uuid: deviceUuid, hostel_id: hostelId});
  } catch (error) {
    console.warn('Initial heartbeat failed:', error);
  }

  // Set up interval (every 5 minutes)
  heartbeatInterval = setInterval(
    async () => {
      try {
        await heartbeatFn({device_uuid: deviceUuid, hostel_id: hostelId});
        console.log('Heartbeat sent successfully');
      } catch (error) {
        console.warn('Heartbeat failed:', error);
      }
    },
    5 * 60 * 1000,
  ); // 5 minutes
};

export const stopHeartbeat = (): void => {
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }
};

