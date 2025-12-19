import { Linking, Alert } from 'react-native';

/**
 * Opens Google Maps with driving directions to the specified coordinates
 * @param {Array} coordinates - Array containing [longitude, latitude]
 * @param {string} locationName - Optional name for the location (for error messages)
 */
export const openGoogleMapsWithDirections = (coordinates, locationName = 'this location') => {
  // Validate coordinates
  if (!Array.isArray(coordinates) || coordinates.length !== 2) {
    Alert.alert(
      'Location Not Available',
      `Coordinates for ${locationName} are not available. Cannot open directions.`,
      [{ text: 'OK' }]
    );
    return;
  }

  const [longitude, latitude] = coordinates;
  
  // Validate that coordinates are valid numbers
  if (typeof latitude !== 'number' || typeof longitude !== 'number' || 
      isNaN(latitude) || isNaN(longitude)) {
    Alert.alert(
      'Invalid Coordinates',
      `Invalid coordinates for ${locationName}. Cannot open directions.`,
      [{ text: 'OK' }]
    );
    return;
  }

  // Create Google Maps URL with directions
  const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`;
  
  Linking.openURL(url).catch((error) => {
    console.error('Error opening Google Maps:', error);
    Alert.alert(
      'Unable to Open Maps',
      'Unable to open Google Maps. Please try again or check if Google Maps is installed.',
      [{ text: 'OK' }]
    );
  });
};

/**
 * Opens Google Maps to show a specific location (without directions)
 * @param {Array} coordinates - Array containing [longitude, latitude]
 * @param {string} locationName - Optional name for the location (for error messages)
 */
export const openGoogleMapsLocation = (coordinates, locationName = 'this location') => {
  // Validate coordinates
  if (!Array.isArray(coordinates) || coordinates.length !== 2) {
    Alert.alert(
      'Location Not Available',
      `Coordinates for ${locationName} are not available. Cannot open maps.`,
      [{ text: 'OK' }]
    );
    return;
  }

  const [longitude, latitude] = coordinates;
  
  // Validate that coordinates are valid numbers
  if (typeof latitude !== 'number' || typeof longitude !== 'number' || 
      isNaN(latitude) || isNaN(longitude)) {
    Alert.alert(
      'Invalid Coordinates',
      `Invalid coordinates for ${locationName}. Cannot open maps.`,
      [{ text: 'OK' }]
    );
    return;
  }

  // Create Google Maps URL to show location
  const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
  
  Linking.openURL(url).catch((error) => {
    console.error('Error opening Google Maps:', error);
    Alert.alert(
      'Unable to Open Maps',
      'Unable to open Google Maps. Please try again or check if Google Maps is installed.',
      [{ text: 'OK' }]
    );
  });
};

/**
 * Extracts coordinates from job data with comprehensive fallback logic
 * @param {Object} jobData - The job data object
 * @param {Object} siteAddress - Optional site address data
 * @returns {Array|null} - Array containing [longitude, latitude] or null if not found
 */
export const extractJobCoordinates = (jobData, siteAddress = null) => {
  // First try to get coordinates from siteAddress
  let coordinates = siteAddress?.address?.location?.coordinates;

  // If not available, try to get from jobData.siteAddress.address
  if (!coordinates && jobData?.siteAddress?.address?.location?.coordinates) {
    coordinates = jobData.siteAddress.address.location.coordinates;
  }

  // If still not available, try to get from jobData.address
  if (!coordinates && jobData?.address?.location?.coordinates) {
    coordinates = jobData.address.location.coordinates;
  }

  return coordinates;
};
