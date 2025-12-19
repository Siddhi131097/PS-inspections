import {useEffect, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useOfflineCache = (key, liveData, isOffline) => {
  const [cachedData, setCachedData] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem(key)
      .then(data => {
        if (data) {
          const parsed = JSON.parse(data);
          setCachedData(parsed);
        }
      })
      .catch(err => {
        throw err
      });
  }, [key]);

  // Save liveData to cache when online and data is available
  useEffect(() => {
    if (!isOffline && liveData) {
      AsyncStorage.setItem(key, JSON.stringify(liveData)).catch(err =>
        console.warn(`Failed to cache data for ${key}:`, err),
      );
     setCachedData(liveData);
    }
  }, [key, liveData, isOffline]);

  if (isOffline) {
    return cachedData;
  }
  return liveData ?? cachedData;
};
