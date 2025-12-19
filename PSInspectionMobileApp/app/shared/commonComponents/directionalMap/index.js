// DirectionalMap.jsx
import React, {useEffect, useState, useCallback, useRef, useMemo} from 'react';
import {View, Alert, Platform, Text, ToastAndroid, Linking, InteractionManager} from 'react-native';
import MapView, {Marker, PROVIDER_DEFAULT, PROVIDER_GOOGLE} from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import NetInfo from '@react-native-community/netinfo';
import {useToast} from 'react-native-toast-notifications';
import {useSelector} from 'react-redux';
import mapStyle from './style';
import {Button, IconButton, useTheme} from 'react-native-paper';
import useThemedStyles from '../../utils/theme/useThemedStyles';
import {getCurrentLocation, requestLocationPermission} from '../../utils/helper/permissions';

const MAP_PROVIDER = Platform.select({ios: PROVIDER_DEFAULT, android: PROVIDER_GOOGLE});
const DELTA = {latitudeDelta: 0.025, longitudeDelta: 0.025};
const GOOGLE_API_KEY = 'AIzaSyC81IAA5AThaEHlEvnCC3oS5AtCjBiOdVc';

const earthRadius = 6371000; // Earth radius in meters

// ✅ **Open Google Maps Navigation**
export const openGoogleMaps = async (latitude, longitude) => {
  const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`;
  const supported = await Linking.canOpenURL(url);
  if (!supported) {
    throw new Error('unsupported-url');
  }
  return Linking.openURL(url);
};

export default function DirectionalMap({initialAddress, onClose}) {
  const mapRef = useRef(null);
  const isMountedRef = useRef(true);

  // 🔥 State Management
  const [adminLocation, setAdminLocation] = useState(null);
  const [isOffline, setIsOffline] = useState(false);
  const [distanceToCustomer, setDistanceToCustomer] = useState(null);
  const [shouldRenderMap, setShouldRenderMap] = useState(false);
  const [isOpeningMaps, setIsOpeningMaps] = useState(false);

  const toast = useToast();
  const theme = useTheme();
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const styles = useThemedStyles(mapStyle);
  const {buttonContainer, distanceBox, distanceText} = styles;

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Delay MapView mount until after interactions to keep other UI responsive
  useEffect(() => {
    const interactionHandle = InteractionManager.runAfterInteractions(() => {
      if (isMountedRef.current) {
        setShouldRenderMap(true);
      }
    });
    return () => interactionHandle?.cancel();
  }, []);

  // ✅ **Network Connectivity Listener**
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOffline(!state.isConnected);
    });

    return () => unsubscribe();
  }, []);

  const destination = useMemo(() => {
    if (!initialAddress) {
      return null;
    }
    const lat = Number(initialAddress.latitude);
    const lng = Number(initialAddress.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return null;
    }
    return {latitude: lat, longitude: lng};
  }, [initialAddress]);

  // ✅ **Fetch Admin's Current Location and Start Live Tracking**
  const fetchAdminLocation = useCallback(async () => {
    try {
      if (isOffline) {
        // toast.show('Cannot update location while offline.', {type: 'danger',placement:'top'});
        return;
      }
      if (!destination) {
        return;
      }

      const {granted} = await requestLocationPermission();
      if (!granted) {
        Alert.alert('Location Permission Required', 'Please enable location access in settings.', [
          {text: 'Open Settings', onPress: () => Linking.openSettings()},
          {text: 'Cancel', style: 'cancel'},
        ]);
        return;
      }

      const location = await getCurrentLocation();
      if (location && location.latitude && location.longitude) {
        if (!isMountedRef.current) {
          return;
        }
        setAdminLocation(location);

        // // 🔥 Animate map to the new location
        // if (mapRef.current) {
        //   mapRef.current.animateToRegion({
        //     ...location,
        //     ...DELTA,
        //   }, 1000);
        // }

        // 🔥 Calculate distance to Customer
        const customerLocation = destination;

        const distance = calculateDistance(location, customerLocation);
        if (!isMountedRef.current) {
          return;
        }
        setDistanceToCustomer(distance);

        // 🚀 **Toast Message if within 10 meters**
        if (distance < 10 && isMountedRef.current) {
          ToastAndroid.show("You have arrived at the customer's location!", ToastAndroid.LONG);
        }
      }
    } catch (error) {
      if (isMountedRef.current) {
        toast.show('Unable to fetch your current location right now.', {type: 'danger', placement: 'top'});
      }
    }
  }, [destination, isOffline, toast]);

  // ✅ **Live Tracking Interval**
  useEffect(() => {
    fetchAdminLocation(); // Initial Fetch
    // const interval = setInterval(() => {
    //   fetchAdminLocation();
    // }, 5000); // 🔄 Update every 5 seconds

    // return () => clearInterval(interval);
  }, [fetchAdminLocation]);

  // ✅ **Set the initial region**
  const initialRegion = destination
    ? {
        ...destination,
        ...DELTA,
      }
    : {...DELTA, latitude: 0, longitude: 0};

  // ✅ **Calculate Distance Using Haversine Formula**
  const calculateDistance = (loc1, loc2) => {
    const toRad = x => (x * Math.PI) / 180;

    const dLat = toRad(loc2.latitude - loc1.latitude);
    const dLon = toRad(loc2.longitude - loc1.longitude);

    const lat1 = toRad(loc1.latitude);
    const lat2 = toRad(loc2.latitude);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = earthRadius * c;

    return distance;
  };

  // ✅ **Marker Logic**
  const renderMarkers = () => {
    if (!destination) {
      return null;
    }
    return (
      <>
        {/* Customer Marker */}
        <Marker
          key="destination-marker"
          coordinate={{
            latitude: destination.latitude,
            longitude: destination.longitude,
          }}
          pinColor="red"
          title="Customer Location"
        />

        {/* Admin Marker */}
        {adminLocation && (
          <Marker key="admin-marker" coordinate={adminLocation} pinColor="blue" title="Current Location" />
        )}
      </>
    );
  };

  // Stable key prevents RN from inserting MapView children at invalid indices
  const routeKey = useMemo(() => {
    if (!adminLocation || !destination) {
      return null;
    }
    const adminLat = Number(adminLocation.latitude);
    const adminLng = Number(adminLocation.longitude);
    const destLat = Number(destination.latitude);
    const destLng = Number(destination.longitude);
    if (![adminLat, adminLng, destLat, destLng].every(Number.isFinite)) {
      return null;
    }
    return `route-${adminLat}-${adminLng}-${destLat}-${destLng}`;
  }, [adminLocation, destination]);

  // ✅ **Render Directions Path**
  const renderDirections = () => {
    if (adminLocation && destination && routeKey) {
      return (
        <MapViewDirections
          key={routeKey}
          origin={adminLocation}
          destination={destination}
          apikey={GOOGLE_API_KEY}
          strokeWidth={3}
          strokeColor="hotpink"
          // onError={error => {
          //   toast.show(
          //     'Sorry, we couldn’t get directions for this route. The distance might be too long or unsupported.',
          //     {type: 'warning', placement: 'top'},
          //   );
          // }}
        />
      );
    }
    return null;
  };

  const handleOpenMaps = useCallback(async () => {
    if (!destination || isOpeningMaps) {
      return;
    }
    try {
      setIsOpeningMaps(true);
      await openGoogleMaps(destination.latitude, destination.longitude);
    } catch (error) {
      toast.show('Unable to open Google Maps. Please try again.', {type: 'danger', placement: 'top'});
    } finally {
      setIsOpeningMaps(false);
    }
  }, [destination, isOpeningMaps, toast]);

  return (
    <View style={styles.flex1}>
      {isOffline && <Text style={styles.offlineText}>{translations?.offlineText}</Text>}

      {/* 🔥 Live Distance Display */}
      {distanceToCustomer !== null && (
        <View style={distanceBox}>
          <Text style={distanceText}>
            {translations?.distanceCustomer} :{' '}
            {distanceToCustomer >= 1000
              ? `${(distanceToCustomer / 1000).toFixed(1)} km`
              : `${distanceToCustomer.toFixed(1)} meters`}
          </Text>
        </View>
      )}

      {destination && shouldRenderMap ? (
        <View style={styles.mapWrapper} collapsable={false}>
          <MapView style={styles.flex1} ref={mapRef} provider={MAP_PROVIDER} initialRegion={initialRegion}>
            {renderMarkers()}
            {renderDirections()}
          </MapView>
        </View>
      ) : (
        <View style={[styles.flex1, styles.mapFallback]}>
          <Text style={styles.offlineText}>{translations?.mapLoading ?? 'Loading map…'}</Text>
        </View>
      )}

      {destination && (
        <View style={buttonContainer}>
          <Button
            mode="contained"
            onPress={handleOpenMaps}
            style={styles.btnStyle}
            labelStyle={styles.btnLabel}
            compact={true}
            loading={isOpeningMaps}
            disabled={isOpeningMaps}>
            {translations?.openMap}
          </Button>
        </View>
      )}
    </View>
  );
}
