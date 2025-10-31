/**
 * useNetworkStatus Hook
 * 
 * React hook for monitoring network connectivity
 */

import { useState, useEffect } from 'react';

export const useNetworkStatus = () => {
  const [isConnected, setIsConnected] = useState<boolean | null>(true); // Default to online
  const [connectionType, setConnectionType] = useState<string>('unknown');

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    // Dynamically import NetInfo to avoid native module errors
    import('@react-native-community/netinfo')
      .then(({ default: NetInfo }) => {
        // Fetch initial state
        NetInfo.fetch()
          .then(state => {
            setIsConnected(state.isConnected);
            setConnectionType(state.type);
          })
          .catch((error) => {
            console.warn('NetInfo fetch failed, assuming online:', error);
            setIsConnected(true);
            setConnectionType('unknown');
          });

        // Subscribe to network state updates
        unsubscribe = NetInfo.addEventListener(state => {
          setIsConnected(state.isConnected);
          setConnectionType(state.type);
        });
      })
      .catch((error) => {
        console.warn('NetInfo not available, assuming online:', error);
        setIsConnected(true);
        setConnectionType('unknown');
      });

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  return {
    isConnected,
    connectionType,
    isOnline: isConnected === true,
    isOffline: isConnected === false,
  };
};

