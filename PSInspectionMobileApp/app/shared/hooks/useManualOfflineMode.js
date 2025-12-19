import { useEffect, useCallback, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import NetInfo from '@react-native-community/netinfo';
import { setManualOffline, initializeManualOfflineFromStorage } from '../store/slices/manualOfflineSlice';

/**
 * Hook for manual offline mode toggle
 * Uses Redux for global state management - all components re-render when state changes
 * Only for inspectors - allows forcing offline mode even when internet is available
 * 
 * Behavior:
 * - When network goes offline automatically → automatically enables offline mode
 * - When network comes back → stays offline until user manually toggles to online
 */
export const useManualOfflineMode = () => {
  const dispatch = useDispatch();
  const { isManualOffline, isLoading } = useSelector(state => state.manualOffline || { isManualOffline: false, isLoading: true });
  const [hasInternet, setHasInternet] = useState(true);
  const previousInternetState = useRef(true);
  const isInitialized = useRef(false);
  const isManualOfflineRef = useRef(isManualOffline);

  // Keep ref in sync with current state
  useEffect(() => {
    isManualOfflineRef.current = isManualOffline;
  }, [isManualOffline]);

  // Initialize from AsyncStorage on mount (only once)
  useEffect(() => {
    if (isLoading) {
      dispatch(initializeManualOfflineFromStorage());
    }
  }, [dispatch, isLoading]);

  // Monitor internet connectivity and auto-enable offline mode when network goes offline
  useEffect(() => {
    // Wait for storage initialization to complete before checking network state
    if (isLoading) {
      return;
    }

    const checkInternet = async () => {
      const state = await NetInfo.fetch();
      const isReachable = state?.isInternetReachable;
      const connected = state?.isConnected && (isReachable === null || isReachable === undefined || isReachable === true);
      
      // Handle initial state: if app starts without internet, enable offline mode
      if (!isInitialized.current && !connected && !isManualOfflineRef.current) {
        dispatch(setManualOffline(true));
      }
      
      // Only auto-enable offline mode after initial load is complete
      if (isInitialized.current && previousInternetState.current && !connected) {
        // Network went offline automatically - enable offline mode
        // Only do this if user hasn't manually set it to online (isManualOffline is false)
        if (!isManualOfflineRef.current) {
          dispatch(setManualOffline(true));
        }
      }
      
      previousInternetState.current = connected;
      setHasInternet(connected);
      isInitialized.current = true;
    };

    checkInternet();

    const unsubscribe = NetInfo.addEventListener(state => {
      const isReachable = state?.isInternetReachable;
      const connected = state?.isConnected && (isReachable === null || isReachable === undefined || isReachable === true);
      
      // Network state changed
      if (isInitialized.current) {
        // If network went from online to offline, automatically enable offline mode
        if (previousInternetState.current && !connected) {
          // Network went offline automatically - enable offline mode
          // Only do this if user hasn't manually set it to online (isManualOffline is false)
          if (!isManualOfflineRef.current) {
            dispatch(setManualOffline(true));
          }
        }
        // When network comes back, we DON'T automatically disable offline mode
        // User must manually toggle to go back online
      }
      
      previousInternetState.current = connected;
      setHasInternet(connected);
      isInitialized.current = true;
    });

    return () => unsubscribe();
  }, [dispatch, isLoading]);

  // Toggle manual offline mode - dispatches Redux action (triggers re-render in all components)
  const toggleManualOffline = useCallback((enabled) => {
    dispatch(setManualOffline(enabled));
  }, [dispatch]);

  return {
    isManualOffline,
    toggleManualOffline,
    isLoading,
    hasInternet,
  };
};

export default useManualOfflineMode;

