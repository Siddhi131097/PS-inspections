import {Dimensions, Platform} from 'react-native';

export const {height, width} = Dimensions.get('screen');
export const isIOS = Platform.OS === 'ios';
export const imageSize = 10000000;

export const MAP_BASE_URL = 'https://maps.googleapis.com/maps/api';
export const GOOGLE_MAP_API_KEY = 'AIzaSyC81IAA5AThaEHlEvnCC3oS5AtCjBiOdVc';  // TODO: Swap with client credentials and ensure the Places API is enabled in the Google Cloud Console.

export const CABLE_SIZE_LIST = [2.5,4,6,10,16,25,35];
export const INVERTER_NUMBER_PHASES = [1,3]
export const CB_SIZE = [16, 20, 25, 32, 40, 50, 63]