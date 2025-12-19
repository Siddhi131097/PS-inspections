import axios from 'axios';

import config from '../config';
import {GOOGLE_MAP_API_KEY} from '../constant';
import {calculateDistance} from '../utils/helper/function';
import {safeFirst, safeSplitFirst} from '../utils/helper/safeArrayAccess';

export const fetchLocationsFromLatLng = requestBody => {
  const url = `${config.geoCoder}?latlng=${requestBody.latitude},${requestBody.longitude}&key=${GOOGLE_MAP_API_KEY}`;

  return axios.get(url);
};

export const fetchSuggestions = query => {
  const url = `${config.fetchSuggestions}?input=${query}&key=${GOOGLE_MAP_API_KEY}&types=geocode`;

  return axios.get(url);
};

export const fetchCoordinatesFromAddress = address => {
  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
    address,
  )}&key=${GOOGLE_MAP_API_KEY}`;

  return axios.get(url);
};

export const fetchPlaceDetails = async placeId => {
  const url = `${config.fetchPlaceDetails}?place_id=${placeId}&key=${GOOGLE_MAP_API_KEY}`;

  try {
    const response = await axios.get(url);
    const location = response.data.result.geometry.location;
    return location;
  } catch (error) {
    throw new Error(error);
  }
};

export const formatAddressFromAddComp = ({addressComponents = [], currentAddress = ''}) => {
  // Extract specific address components
  const getComponent = types =>
    addressComponents.find(comp => types.some(type => comp.types.includes(type)))?.long_name ?? '';

  const street = getComponent(['route']); // Street name
  const locality = getComponent(['sublocality', 'neighborhood', 'locality']); // Neighborhood or locality
  const city = getComponent(['administrative_area_level_2']); // City
  const state = getComponent(['administrative_area_level_1']); // State
  const country = getComponent(['country']); // Country

  // Ensure at least some meaningful address is returned
  const line1 = street || safeSplitFirst(currentAddress, ',') || 'Unknown Street';
  const line2 = locality || city || 'Unknown Area';

  return {
    line1,
    line2,
    city,
    state,
    country,
  };
};

export const fetchLocationAction = async requestBody => {
  try {
    const {latitude, longitude} = requestBody || {};

    const response = await fetchLocationsFromLatLng({latitude, longitude});
    const locationsResults = response?.data?.results ?? [];

    if (locationsResults?.length === 0) {
      return {line1: 'Unknown location', line2: ''};
    }

    const firstResult = safeFirst(locationsResults);
    const currentAddress = firstResult?.formatted_address;
    const addressComponents = firstResult?.address_components ?? [];

    const formattedAddress = formatAddressFromAddComp({addressComponents, currentAddress});
    return formattedAddress;
  } catch (error) {
    throw new Error(error);
  }
};

export const fetchSuggestionsAction = async ({query, currentLocation}) => {
  if (!query) {
    return [];
  }

  try {
    const response = await fetchSuggestions(query);
    const predictions = response?.data?.predictions ?? [];

    if (predictions?.length > 0) {
      const suggestions = await Promise.all(
        predictions.map(async prediction => {
          const locationDetailResponse = await fetchPlaceDetails(prediction?.place_id);

          const distance = calculateDistance(
            currentLocation.latitude,
            currentLocation.longitude,
            locationDetailResponse?.lat,
            locationDetailResponse?.lng,
          );

          return {
            distance: distance.toFixed(1),
            placeId: prediction?.place_id,
            main_text: prediction?.structured_formatting?.main_text,
            secondary_text: prediction?.structured_formatting?.secondary_text,
            latitude: locationDetailResponse?.lat,
            longitude: locationDetailResponse?.lng,
          };
        }),
      );

      return suggestions;
    } else {
      return [];
    }
  } catch (error) {
    throw new Error(error);
  }
};

export const fetchLatLngFromAddressAction = async address => {
  try {
    const response = await fetchCoordinatesFromAddress(address);

    const firstResult = safeFirst(response?.data?.results);
    if (firstResult?.geometry?.location) {
      const {lat, lng} = firstResult?.geometry?.location || {};

      return {
        latitude: lat,
        longitude: lng,
      };
    } else {
      return null;
    }
  } catch (error) {
    throw new Error(error);
  }
};
