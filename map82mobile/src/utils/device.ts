import Config from 'react-native-config';

let heartbeatInterval: NodeJS.Timeout | null = null;

export const getDeviceUuid = (): string | null => {
  const uuid = Config.DEVICE_UUID;
  if (!uuid || uuid === 'GUARD-DEMO-UUID-0001') {
    console.warn('[Device] DEVICE_UUID not configured or using demo value');
    return null;
  }
  return uuid;
};

export const getHostelId = (): number => {
  const hostelId = Config.HOSTEL_ID ? parseInt(Config.HOSTEL_ID, 10) : 1;
  return hostelId;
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

