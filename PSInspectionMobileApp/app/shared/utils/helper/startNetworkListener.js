import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import JobUpdateService from './JobUpdateService';
import {syncOfflineJobDetailsUpdates} from './offlineJobDetailsQueue';
import store from '../../store/store';
import {
  queueJobUpdate,
  markJobUpdateProcessing,
  markJobUpdateSuccess,
  markJobUpdateFailure,
} from '../../store/slices/jobUpdateQueueSlice';

const OFFLINE_QUEUE_KEY = 'offline_update_queue';

const extractArrayFromRef = value => {
  if (!value) {
    return [];
  }
  if (Array.isArray(value)) {
    return value;
  }
  if (typeof value === 'object' && Array.isArray(value.current)) {
    return value.current;
  }
  return [];
};

const sanitizeLegacyPayload = payload => {
  if (!payload || !payload.jobId || !payload.data) {
    return null;
  }

  return {
    jobId: payload.jobId,
    data: payload.data,
    originalMediaIds: extractArrayFromRef(payload.originalMediaIds),
    originalMediaKeys: extractArrayFromRef(payload.originalMediaKeys),
    jobData: payload.jobData || null,
    jobMedia: payload.jobMedia || null,
    simproCustomFields: payload.simproCustomFields || [],
  };
};

let legacyQueueImported = false;

const MAX_JOB_UPDATE_RETRIES = 3;

const importLegacyQueue = async () => {
  if (legacyQueueImported) {
    return;
  }
  legacyQueueImported = true;

  try {
    const offlineQueueData = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
    const offlineQueue = offlineQueueData ? JSON.parse(offlineQueueData) : [];
    if (!offlineQueue?.length) {
      return;
    }

    offlineQueue.forEach(item => {
      const sanitized = sanitizeLegacyPayload(item);
      if (sanitized) {
        store.dispatch(queueJobUpdate(sanitized));
      }
    });

    await AsyncStorage.removeItem(OFFLINE_QUEUE_KEY);
  } catch (error) {
    console.error('Failed to import legacy offline queue:', error);
  }
};

export const syncOfflineUpdates = async () => {
  try {
    await importLegacyQueue();

    const state = store.getState();
    const pendingUpdates = state?.jobUpdateQueue?.pending || {};
    const processingUpdates = state?.jobUpdateQueue?.processing || {};

    const entries = Object.entries(pendingUpdates);
    if (entries.length === 0) {
      await syncOfflineJobDetailsUpdates();
      return;
    }

    for (const [queueId, payload] of entries) {
      if (processingUpdates?.[queueId]) {
        continue;
      }

      store.dispatch(markJobUpdateProcessing({queueId}));

      try {
        const originalMediaIdsRef = {current: payload.originalMediaIds || []};
        const originalMediaKeysRef = {current: payload.originalMediaKeys || []};

        await JobUpdateService.handleUpdateJob(
          payload.data,
          payload.jobId,
          originalMediaIdsRef,
          originalMediaKeysRef,
          null,
          payload.jobData,
          payload.jobMedia,
          payload.simproCustomFields,
        );

        store.dispatch(markJobUpdateSuccess({queueId}));
      } catch (err) {
        console.error('Error syncing job update:', err);
        store.dispatch(markJobUpdateFailure({queueId, maxRetries: MAX_JOB_UPDATE_RETRIES}));
      }
    }

    await syncOfflineJobDetailsUpdates();
  } catch (error) {
    console.error('Error syncing offline updates:', error);
  }
};

let netSubscription;
let storeSubscription;
let lastManualOfflineState = null;

const isManualOfflineEnabled = () => {
  return store.getState()?.manualOffline?.isManualOffline;
};

const shouldSyncNow = () => {
  return !isManualOfflineEnabled();
};

const attemptSync = async () => {
  if (!shouldSyncNow()) {
    return;
  }

  const state = await NetInfo.fetch();
  if (state?.isConnected) {
    await syncOfflineUpdates();
  }
};

const startNetworkListener = () => {
  attemptSync();

  netSubscription = NetInfo.addEventListener(state => {
    if (state.isConnected) {
      attemptSync();
    }
  });

  lastManualOfflineState = isManualOfflineEnabled();
  storeSubscription = store.subscribe(() => {
    const currentState = isManualOfflineEnabled();
    if (currentState === lastManualOfflineState) {
      return;
    }

    lastManualOfflineState = currentState;
    if (!currentState) {
      attemptSync();
    }
  });

  return () => {
    netSubscription?.();
    storeSubscription?.();
  };
};

export default startNetworkListener;
