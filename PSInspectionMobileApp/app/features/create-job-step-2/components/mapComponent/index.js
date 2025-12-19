import React from 'react';
import {Platform, View} from 'react-native';
import {Text} from 'react-native-paper';

import {useSelector} from 'react-redux';

import MapView, {Marker, PROVIDER_DEFAULT, PROVIDER_GOOGLE} from 'react-native-maps';

import useMapLogic from '../../hooks/useMapLogic';
import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

const MAP_PROVIDER = Platform.select({ios: PROVIDER_DEFAULT, android: PROVIDER_GOOGLE});

const DELTA = {latitudeDelta: 0.025, longitudeDelta: 0.025};

export default function MapComponent({navigation, jobId, initialAddress}) {
  const userLocation = useSelector(state => state?.location?.userLocation);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const {handleRegionChange, mapRef, markerPosition} = useMapLogic(initialAddress);

  const componentStyles = useThemedStyles(createComponentStyles);
  const {mapContainer, map} = componentStyles || {};

  if (!userLocation) {
    return <Text style={componentStyles.permissionText}>{translations?.permissionMessage}</Text>;
  };

  return (
    <View style={mapContainer}>
      <MapView
        style={map}
        ref={mapRef}
        provider={MAP_PROVIDER}
        initialRegion={{...userLocation, ...DELTA}}
        onRegionChangeComplete={handleRegionChange}>
        <Marker coordinate={userLocation} pinColor="blue" />
        {markerPosition && <Marker coordinate={markerPosition} pinColor="red" />}
      </MapView>
    </View>
  );
}
