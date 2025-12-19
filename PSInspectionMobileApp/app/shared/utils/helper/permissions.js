import {Alert, Platform} from 'react-native';
import {check, PERMISSIONS, request, RESULTS} from 'react-native-permissions';

import Geolocation from '@react-native-community/geolocation';

const requestPermissionsAgain = async permission => {
  try {
    const requestResult = await request(permission);
    if (requestResult === RESULTS.GRANTED) {
      return true;
    } else {
      // Handle permission denied
      Alert.alert('Permission Denied', 'Storage access is required to upload files. Please enable it in settings.');
      return false;
    }
  } catch (error) {
    console.log('%c Line:15 🍋 error', 'color:#e41a6a', error);
    return false;
  }
};

export const checkStoragePermission = async () => {
  try {

    if(Platform.OS === "ios") return true;

    const permission = Platform.select({
      android:
        Platform.Version >= 33 ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE,
    });

    const result = await check(permission);

    switch (result) {
      case RESULTS.GRANTED:
        return true;
      case RESULTS.DENIED:
      case RESULTS.UNDETERMINED: {
        return requestPermissionsAgain(permission);
      }
      case RESULTS.BLOCKED:
      case RESULTS.LIMITED:
      case RESULTS.UNAVAILABLE:
        Alert.alert('Permission Denied', 'Storage access is required to upload files. Please enable it in settings.');
        return false;
    }
  } catch (error) {
    console.log('%c Line:29 🍰 error in checkPermissions func', 'color:#2eafb0', error);
    return false;
  }
};

// Now Location permission code
export const requestLocationPermission = async () => {
  try {
    const permission =
      Platform.OS === 'ios' ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

    const status = await request(permission);

    if (status === RESULTS.GRANTED) {
      return {granted: true};
    } else if (status === RESULTS.BLOCKED) {
      return {granted: false, isPermanentlyBlocked: true};
    } else {
      return {granted: false, isPermanentlyBlocked: false};
    }
  } catch (error) {
    console.log('%c Line:67 🥥 error', 'color:#b03734', error);
    return {granted: false, isPermanentlyBlocked: false};
  }
};

const getCurrentPosition = async () => {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      position => {
        const newLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };
        resolve(newLocation);
      },
      error => {
        reject(new Error(error));
      },
    );
  });
};

export const getCurrentLocation = async () => {
  try {
    const location = await getCurrentPosition();

    if (location) {
      return location;
    } else {
      return null;
    }
  } catch (error) {
    console.log('%c Line:93 🍒 error', 'color:#ffdd4d', error);
    throw error
  }
};
