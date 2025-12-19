import React, {useRef, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import MapView, {Marker, PROVIDER_DEFAULT} from 'react-native-maps';

// Default marker coordinates - Melbourne, Australia
const markerCoords = {
  latitude: -37.8136,  // Melbourne latitude
  longitude: 144.9631, // Melbourne longitude
};

export default function MapScreen() {
  const [coordinates, setCoordinates] = useState(markerCoords);

  const mapRef = useRef(null);
  const previousRegion = useRef(null);

  // Detect zoom gestures by comparing region changes
  const handleRegionChange = (region) => {
    if (previousRegion.current) {
      const deltaChange = Math.abs(
        previousRegion.current.latitudeDelta - region.latitudeDelta
      );
      // If delta changed significantly, it's likely a zoom gesture
      // MapView handles this natively, so we just track the region
    }
    previousRegion.current = region;
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={{
          ...coordinates,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        ref={mapRef}
        scrollEnabled={true}
        zoomEnabled={true} // Allow zooming
        rotateEnabled={false}
        pitchEnabled={false}
        zoomControlEnabled={true}
        showsZoomControls={true}
        onRegionChange={handleRegionChange}
        onRegionChangeComplete={region => {
          setCoordinates(region);
        }}>
        <Marker coordinate={coordinates} />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
});
