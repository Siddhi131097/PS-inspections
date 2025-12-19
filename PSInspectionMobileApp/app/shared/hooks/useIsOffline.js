import {useState, useEffect} from 'react';
import NetInfo from '@react-native-community/netinfo';

/**
 * Hook to detect network offline status
 * @param {boolean} manualOfflineMode - If true, always returns offline (for manual offline toggle)
 */
export const useIsOffline = (manualOfflineMode = false) => {
  const [isOffline, setIsOffline] = useState(manualOfflineMode); // Initialize with manual offline mode

  useEffect(() => {
    // Immediately update when manualOfflineMode changes (synchronous update)
    setIsOffline(manualOfflineMode);
    
    // If manual offline mode is enabled, always return offline (no need to check network)
    if (manualOfflineMode) {
      return;
    }

    // When manual offline is disabled, check network state
    const checkNetworkState = async () => {
      const state = await NetInfo.fetch();
      const isReachable = state?.isInternetReachable;
      const offline = !(
        state?.isConnected &&
        (isReachable === null || isReachable === undefined || isReachable === true)
      );
      setIsOffline(offline);
    };

    checkNetworkState();

    // Listen for network state changes
    const unsubscribe = NetInfo.addEventListener(state => {
      // If manual offline mode is enabled, ignore network changes
      if (manualOfflineMode) {
        setIsOffline(true);
        return;
      }

      const isReachable = state?.isInternetReachable;
      const offline = !(
        state?.isConnected &&
        (isReachable === null || isReachable === undefined || isReachable === true)
      );
      setIsOffline(offline);
    });

    return () => unsubscribe();
  }, [manualOfflineMode]);

  return isOffline;
};

export default useIsOffline;

