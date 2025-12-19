import React, {useRef, useMemo, useCallback, useState, useEffect} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Alert} from 'react-native';
import MapView, {Marker} from 'react-native-maps';
import {IconButton, useTheme} from 'react-native-paper';
import BottomSheet, {BottomSheetFlatList} from '@gorhom/bottom-sheet';
import Geolocation from '@react-native-community/geolocation';

import {mainStyle} from './style';
import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import JobCardView from '../JobCardView';
import BlueMarkerIcon from '../../../../assets/SVG/BlueMarkerIcon';
import { useSelector, useDispatch } from 'react-redux';
import RefreshIconButton from '../../../../shared/commonComponents/refreshIconButton';
import {getCurrentLocation, requestLocationPermission} from '../../../../shared/utils/helper/permissions';
import {setUserLocation} from '../../../../shared/store/slices/locationSlice';
import {safeFirst, safeGet} from '../../../../shared/utils/helper/safeArrayAccess';

const DELTA = {latitudeDelta: 0.09, longitudeDelta: 0.09};
const DEFAULT_REGION = {latitude: -37.8136, longitude: 144.9631, ...DELTA};

const isFiniteNumber = value => Number.isFinite(Number(value));

const normalizeRegion = region => {
  if (!region) {
    return DEFAULT_REGION;
  }

  const latitude = Number(region.latitude);
  const longitude = Number(region.longitude);
  const latitudeDelta = Number(region.latitudeDelta ?? DELTA.latitudeDelta);
  const longitudeDelta = Number(region.longitudeDelta ?? DELTA.longitudeDelta);

  if (!isFiniteNumber(latitude) || !isFiniteNumber(longitude)) {
    return DEFAULT_REGION;
  }

  return {
    latitude,
    longitude,
    latitudeDelta: isFiniteNumber(latitudeDelta) ? latitudeDelta : DELTA.latitudeDelta,
    longitudeDelta: isFiniteNumber(longitudeDelta) ? longitudeDelta : DELTA.longitudeDelta,
  };
};
const mapTypes = ['standard', 'satellite', 'hybrid', 'terrain'];

const JobsMapView = ({jobs = [], navigation, onRefresh, refreshing}) => {
  const mapRef = useRef(null);
  const bottomSheetRef = useRef(null);
  const styles = useThemedStyles(mainStyle);
  const theme = useTheme();

  const [selectedGroup, setSelectedGroup] = useState(null);
  const [mapTypeIndex, setMapTypeIndex] = useState(0);
  const [currentRegion, setCurrentRegion] = useState(null);
  const [tracksViewChanges, setTracksViewChanges] = useState(true);

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const userLocation = useSelector(state => state?.location?.userLocation);
  const dispatch = useDispatch();

  const safeJobs = useMemo(() => (Array.isArray(jobs) ? jobs.filter(Boolean) : []), [jobs]);

  const mapType = mapTypes[mapTypeIndex];

  const groupedMarkers = useMemo(() => {
    if (!Array.isArray(jobs) || !jobs.length) {
      return [];
    }

    const locationMap = jobs.reduce((acc, job) => {
      const coords = job?.siteAddress?.address?.location?.coordinates;
      if (Array.isArray(coords)) {
        const [lng, lat] = coords;
        if (lat && lng) {
          const key = `${lng},${lat}`;
          if (!acc.has(key)) {
            acc.set(key, []);
          }
          acc.get(key).push(job);
        }
      }

      const key = `${coords.lng},${coords.lat}`;
      if (!acc[key]) {
        acc[key] = {lat: coords.lat, lng: coords.lng, jobs: []};
      }
      acc[key].jobs.push(job);
      return acc;
    }, new Map());

    return Array.from(locationMap.entries())
      .map(([key, groupedJobs]) => {
        const [lng, lat] = key.split(',').map(Number);
        return {
          lat,
          lng,
          jobs: groupedJobs.slice().sort((a, b) => {
            const aId = String(a?._id ?? '');
            const bId = String(b?._id ?? '');
            return aId.localeCompare(bId);
          }),
        };
      })
      .sort((a, b) => {
        if (a.lng !== b.lng) {
          return a.lng - b.lng;
        }
        return a.lat - b.lat;
      });
  }, [jobs]);

  useEffect(() => {
    // Allow Marker to track view changes for a short period so custom SVG renders,
    // then disable for performance.
    const timer = setTimeout(() => setTracksViewChanges(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setTracksViewChanges(true); // force icon update
    const timer = setTimeout(() => setTracksViewChanges(false), 1000);
    return () => clearTimeout(timer);
  }, [jobs]); 

  // Fetch user location if not in Redux
  useEffect(() => {
    if (!userLocation) {
      const fetchLocation = async () => {
        try {
          const {granted} = await requestLocationPermission();
          if (granted) {
            const location = await getCurrentLocation();
            if (location && location.latitude && location.longitude) {
              dispatch(setUserLocation(location));
            }
          }
        } catch (error) {
          throw null
        }
      };
      fetchLocation();
    }
  }, [userLocation, dispatch]);

  const initialRegion = useMemo(() => {
    const firstJob = safeFirst(jobs);
    const coordinates = firstJob?.siteAddress?.address?.location?.coordinates;
    if (coordinates && Array.isArray(coordinates) && coordinates.length >= 2) {
      return {
        latitude: safeGet(coordinates, 1),
        longitude: safeGet(coordinates, 0),
        ...DELTA,
      };
    }
    // If no job markers, use user's current location if available
    if (userLocation && userLocation.latitude && userLocation.longitude) {
      return {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        ...DELTA,
      };
    }
    // Fallback to Melbourne, Australia when no jobs and no user location
    return DEFAULT_REGION;
  }, [userLocation, groupedMarkers]);

  const safeInitialRegion = useMemo(() => normalizeRegion(initialRegion), [initialRegion]);

  // Base spacing for fanned markers (~55m in latitude degrees). We will distribute across rings.
  const baseMarkerOffsetRadius = 0.0005;

  const getSortedJobs = useCallback(() => {
    if (!selectedGroup) return [];
    const selectedIds = new Set(selectedGroup.jobs.map(j => j._id));
    return [
      ...safeJobs.filter(j => selectedIds.has(j._id)),
      ...safeJobs.filter(j => !selectedIds.has(j._id)),
    ];
  }, [selectedGroup, safeJobs]);

  const renderItem = ({item}) => (
    <TouchableOpacity
      onPress={() => {
        bottomSheetRef.current?.close();
        navigation.navigate('JobDetails', {jobId: item._id});
      }}>
      <JobCardView data={item} selected={!!selectedGroup?.jobs.find(j => j._id === item._id)} />
    </TouchableOpacity>
  );

  const handleMarkerPress = useCallback(group => {
    setSelectedGroup(group);
    setTimeout(() => bottomSheetRef.current?.snapToIndex(0), 10);
  }, []);

  const handleLocateMe = () => {
    Geolocation.getCurrentPosition(
      ({coords}) => {
        mapRef.current?.animateToRegion(
          normalizeRegion({
            latitude: coords.latitude,
            longitude: coords.longitude,
            ...DELTA,
          }),
          500,
        );
      },
      error => Alert.alert('Location error:', error.message, [{text: 'OK'}]),
    );
  };

  const snapPoints = useMemo(() => ['40%', '60%'], []);

  // Memoize markers so the MapView children tree stays stable between renders
  const markerElements = useMemo(() => {
    return groupedMarkers.reduce((elements, group) => {
      const total = group.jobs.length;
      const ringSize = Math.min(8, Math.max(1, Math.ceil(total / Math.ceil(total / 8))));
      const getOffsetCoordinate = (baseLat, baseLng, index, count) => {
        if (count <= 1) {
          return {latitude: baseLat, longitude: baseLng};
        }
        const ringIndex = Math.floor(index / ringSize);
        const posInRing = index % ringSize;
        const pointsInThisRing = Math.min(ringSize, count - ringIndex * ringSize);
        const radius = baseMarkerOffsetRadius * (1 + ringIndex * 0.7);
        const angle = (2 * Math.PI * posInRing) / pointsInThisRing;
        const dx = radius * Math.cos(angle);
        const dy = radius * Math.sin(angle);
        return {latitude: baseLat + dy, longitude: baseLng + dx};
      };

      group.jobs.forEach((job, jdx) => {
        const statusColor = job?.status?.Color;
        const coord = getOffsetCoordinate(group.lat, group.lng, jdx, total);
        if (!coord || !Number.isFinite(coord.latitude) || !Number.isFinite(coord.longitude)) {
          return;
        }
        elements.push(
          <Marker
            key={`${group.lng}-${group.lat}-${job?._id ?? jdx}`}
            coordinate={coord}
            tracksViewChanges={tracksViewChanges}
            onPress={() => handleMarkerPress(group)}>
            {statusColor ? (
              <BlueMarkerIcon size="big" color={statusColor} borderColor="white" />
            ) : (
              <BlueMarkerIcon size="big" color="#00A9E0" borderColor="white" />
            )}
          </Marker>,
        );
      });

      return elements;
    }, []);
  }, [groupedMarkers, tracksViewChanges, handleMarkerPress]);

  return (
    <View style={styles.flex1}>
      <View style={StyleSheet.absoluteFill} collapsable={false}>
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFill}
          initialRegion={safeInitialRegion}
          showsUserLocation
          mapType={mapType}
          onRegionChangeComplete={setCurrentRegion}>
          {markerElements}
        </MapView>
      </View>

      {/* Map Type Button */}
      <TouchableOpacity
        style={[
          {
            position: 'absolute',
            top: 15,
            left: 20,
            backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.surface,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: theme.colors.onSurfaceVariant,
            paddingHorizontal: 20,
            height: 40,
            justifyContent: 'center',
          },
        ]}
        onPress={() => setMapTypeIndex((mapTypeIndex + 1) % mapTypes.length)}>
        <Text
          style={[
            theme.fonts.ttCommonsProSemiBoldMedium,
            {color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor},
          ]}>
          {mapType.charAt(0).toUpperCase() + mapType.slice(1)}
        </Text>
      </TouchableOpacity>

      {/* My Location Button */}
      <TouchableOpacity
        style={[styles.myLocation, {backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.surface}]}
        onPress={handleLocateMe}
        activeOpacity={0.85}>
        <Text
          style={[
            theme.fonts.ttCommonsProSemiBoldMedium,
            {color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor},
          ]}>
          {translations?.myLocation}
        </Text>
      </TouchableOpacity>

      {/* Bottom Sheet */}
      <BottomSheet
        ref={bottomSheetRef}
        index={-1}
        snapPoints={snapPoints}
        enableDynamicSizing={false}
        handleStyle={{
          backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
          borderTopLeftRadius: 8,
          borderTopRightRadius: 8,
        }}
        handleIndicatorStyle={{
          backgroundColor: theme.dark ? theme.colors.primary : theme.colors.blackColor, // or any color you want
        }}
        onChange={index => index === -1 && setSelectedGroup(null)}>
        <View
          style={{
            backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
            marginBottom: 20,
            flexGrow: 1,
          }}>
          <View style={styles.flexBox}>
            <Text style={styles.listHeader}>Jobs ({selectedGroup ? getSortedJobs().length : 0})</Text>
            <IconButton
              icon="close"
              size={22}
              onPress={() => bottomSheetRef.current?.close()}
              style={{margin: 0}}
              containerColor="transparent"
            />
          </View>
          <BottomSheetFlatList
            data={selectedGroup ? getSortedJobs() : []}
            keyExtractor={item => item._id}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.containStyle}
          />
        </View>
      </BottomSheet>

      {/* Refresh Floating Button */}
      {typeof onRefresh === 'function' && (
        <RefreshIconButton
          onPress={onRefresh}
          refreshing={refreshing}
          size={24}
          tintColor={theme.colors.primary}
          containerStyle={{
            position: 'absolute',
            bottom: 20,
            right: 20,
            backgroundColor: theme.colors.whiteColor,
            borderRadius: 25,
            width: 50,
            height: 50,
            borderColor: theme.colors.primary,
            borderWidth: 1,
            justifyContent: 'center',
            alignItems: 'center',
            shadowColor: '#000',
            shadowOffset: {width: 0, height: 2},
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
          }}
        />
      )}
    </View>
  );
};

export default JobsMapView;
