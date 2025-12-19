import { Platform } from 'react-native';
import { OneSignal } from 'react-native-onesignal';
import config from '../../config';

let hasInitializedOneSignal = false;

/**
 * Ensures OneSignal is initialized once before any SDK methods are used.
 * Android throws "must call initWithContext before use" if we skip this step.
 * On iOS, calling initialize twice is a no-op, so guarding keeps both platforms happy.
 */
export const ensureOneSignalInitialized = () => {
  if (hasInitializedOneSignal || !config.oneSignalAppId) {
    return;
  }

  try {
    OneSignal.initialize(config.oneSignalAppId);
    if (Platform.OS === 'ios') {
      OneSignal.Notifications.requestPermission(true);
    }
    hasInitializedOneSignal = true;
  } catch (error) {
    console.warn('Failed to initialize OneSignal', error);
  }
};

export default ensureOneSignalInitialized;
