import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Alert, Linking} from 'react-native';

import {useDispatch, useSelector} from 'react-redux';

import debounce from 'lodash.debounce';

import {setAddress, setIsLoading, setUserLocation} from '../../../shared/store/slices/locationSlice';
import {fetchLocationAction} from '../../../shared/api/location';
import {getCurrentLocation, requestLocationPermission} from '../../../shared/utils/helper/permissions';
import { goBack, navigate } from '../../../shared/utils/helper/navigationService';
import { useToast } from 'react-native-toast-notifications';

const DELTA = {latitudeDelta: 0.025, longitudeDelta: 0.025};

export default function useMapLogic(initialAddress) {
  const dispatch = useDispatch();
  const userLocation = useSelector(state => state?.location?.userLocation);
  const address = useSelector(state => state?.location?.address);
  const toast = useToast()

  const mapRef = useRef(null);
  const hasSetInitialMarker = useRef(false);
  const isInitialAnimation = useRef(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  const [markerPosition, setMarkerPosition] = useState(() => {
    if (address) {
      return {
        latitude: address?.latitude,
        longitude: address?.longitude,
      };
    } else if (initialAddress) {
      return {
        latitude: initialAddress?.latitude,
        longitude: initialAddress?.longitude,
      };
    } else if (userLocation) {
      return {
        latitude: userLocation?.latitude,
        longitude: userLocation?.longitude,
      };
    } else {
      return {
        latitude: 0,
        longitude: 0,
      };
    }
  });

  // fetch location with debouncing
  const fetchLocation = useCallback(
    async ({latitude, longitude}) => {
      dispatch(setIsLoading(true));
      try {
        const loc = await fetchLocationAction({latitude, longitude});
        dispatch(setAddress({loc, latitude, longitude}));
      } catch (error) {
        throw error;
      } finally {
        dispatch(setIsLoading(false));
      }
    },
    [dispatch],
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedFetchLocations = useMemo(() => debounce(fetchLocation, 500), []);

  //* Handle location permission and initial setup
  useEffect(() => {
    const initializeLocation = async () => {
      try {
        const {granted, isPermanentlyBlocked} = await requestLocationPermission();

        if (granted) {
          const location = await getCurrentLocation();
          
          // Only dispatch and set marker if location is valid
          if (location && location.latitude && location.longitude) {
            dispatch(setUserLocation(location));

            if (!hasSetInitialMarker.current && !initialAddress) {
              hasSetInitialMarker.current = true;
              setMarkerPosition(location);
            } else if (!hasSetInitialMarker.current && initialAddress) {
              hasSetInitialMarker.current = true;
              setMarkerPosition({latitude: initialAddress?.latitude, longitude: initialAddress?.longitude});
            }
          }
        } else if (isPermanentlyBlocked) {
          Alert.alert('Location Permission Required', 'Please enable location access in settings.', [
            {text: 'Open Settings', onPress: () => Linking.openSettings()},
            { text: 'Cancel', style: 'cancel', onPress: () => {
              goBack()
              toast.show("Location permission is required to set the address.", { type: 'warning',placement:'top' })
            }},
          ]);
        }
      } catch (error) {
        console.log('%c Line:63 🌶 error', 'color:#ea7e5c', error);
        throw null
      }
    };

    initializeLocation();
  }, [dispatch, initialAddress]);

  //* Animate map to marker position when it changes
  useEffect(() => {
    if (markerPosition && mapRef.current) {
      isInitialAnimation.current = true;
      mapRef.current?.animateToRegion({...markerPosition, ...DELTA}, 1000);

      const timeout = setTimeout(() => {
        isInitialAnimation.current = false;
      }, 1100);

      return () => clearTimeout(timeout);
    }
  }, [markerPosition]);

  // * When address changed in redux
  useEffect(() => {
    if (address?.latitude && address?.longitude) {
      setMarkerPosition({
        latitude: address.latitude,
        longitude: address.longitude,
      });
    }
  }, [address]);

  // * To fetch address on first render
  useEffect(() => {
    if (markerPosition?.latitude !== 0 && markerPosition?.longitude !== 0) {
      // skip if we have address data for these exact co-ordinates
      const isExistingAddress =
        address?.loc &&
        Math.abs(address?.latitude - markerPosition?.latitude) < 0.0001 &&
        Math.abs(address?.longitude - markerPosition?.longitude) < 0.0001;

      if (!isExistingAddress) {
        fetchLocation(markerPosition);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markerPosition?.latitude, markerPosition?.longitude]);

  const handleRegionChange = useCallback(
    region => {
      if (isInitialAnimation.current) {
        return;
      }

      setMarkerPosition(prev => {
        const isSame =
          Math.abs(prev.latitude - region.latitude) < 0.0001 && Math.abs(prev.longitude - region.longitude) < 0.0001;

        if (!isSame) {
          debouncedFetchLocations(region);
          return {latitude: region.latitude, longitude: region.longitude};
        }
        return prev; // Prevent unnecessary re-renders
      });
    },
    [debouncedFetchLocations],
  );

  return {markerPosition, mapRef, handleRegionChange};
}
