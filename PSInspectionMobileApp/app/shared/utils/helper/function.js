import moment from 'moment';
import {height} from '../../constant';

import CheckIcon from '../../../assets/SVG/CheckIcon';
import ClockIcon from '../../../assets/SVG/ClockIcon';
import HourglassIcon from '../../../assets/SVG/HourglassIcon';
import AimIcon from '../../../assets/SVG/AimIcon';
import WarningIcon from '../../../assets/SVG/WarningIcon';
import { Alert, Linking, Platform } from 'react-native';
import RNBlobUtil from 'react-native-blob-util';
import axios from 'axios';
import config from '../../config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { extractJobCoordinates, openGoogleMapsWithDirections } from './mapNavigation';
import {safeSplitGet, safeSplitFirst} from './safeArrayAccess';

moment().format();

export const isEmptyFunction = str => {
  return !str.trim().length;
};

export const getDateFromTimestamp = (timestamp, format) => {
  return moment(timestamp).format((format && format) || 'DD MMMM YYYY');
};

export const capitalizeFirstLetter = text => {
  return text?.charAt(0)?.toUpperCase() + text?.slice(1);
};

export const toTitleCase = text => {
  if (!text) return '';
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const getAdjustedStyles = baseFontSize => {
  const scaleFactor = height / 800; // assuming 800 is the base height
  const adjustedFontSize = baseFontSize * scaleFactor;
  return adjustedFontSize;
};


export const groupNotificationsByDate = (notifications = []) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const groups = {};

  // 📝 **Optimized Parse Logic**
  const parseDate = (dateString) => {
    const [datePart, timePart] = dateString.split(' ');
    const [month, day, year] = datePart.split('/');
    return new Date(`${year}-${month}-${day}T${timePart}`);
  };

  // 📝 **Single-pass for Grouping**
  notifications.forEach(notification => {
    const notificationDate = parseDate(notification.date);

    if (isNaN(notificationDate)) {
      return;
    }

    notificationDate.setHours(0, 0, 0, 0);

    // 📝 **Compute Group Title Once**
    const groupTitle =
      notificationDate.getTime() === today.getTime()
        ? 'TODAY'
        : notificationDate.getTime() === yesterday.getTime()
        ? 'YESTERDAY'
        : `${monthNames[notificationDate.getMonth()]} ${notificationDate.getDate()} ${notificationDate.getFullYear()}`;

    // 📝 **Initialize and Push in One Step**
    (groups[groupTitle] = groups[groupTitle] || []).push(notification);
  });

  // 📝 **Sort Groups Efficiently**
  Object.keys(groups).forEach(key => {
    groups[key].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  });

  // 📝 **Directly Create Ordered Groups**
  const orderedGroups = {};

  // Prioritize TODAY, YESTERDAY, then descending dates
  ['TODAY', 'YESTERDAY']
    .concat(
      Object.keys(groups)
        .filter(key => key !== 'TODAY' && key !== 'YESTERDAY')
        .sort((a, b) => {
          const dateA = new Date(a.replace(/(\w+)\s(\d+)\s(\d+)/, '$2 $1 $3'));
          const dateB = new Date(b.replace(/(\w+)\s(\d+)\s(\d+)/, '$2 $1 $3'));
          return dateB - dateA;
        })
    )
    .forEach(key => {
      orderedGroups[key] = groups[key];
    });

  return orderedGroups;
};

export const formatNotificationTime = isoString => {
  // Explicitly parse the format
  const parsedDate = moment.utc(isoString, 'MM/DD/YYYY HH:mm:ss');

  // If the date is valid, format it
  if (parsedDate.isValid()) {
    // Set the timezone to IST (UTC +5:30)
    return parsedDate.utcOffset('+05:30').format('hh:mm A');
  } else {
    return '';
  }
};
const toRadians = degrees => (degrees * Math.PI) / 180;
const MILES_TO_KILOMETER = 1.60934;

export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in KM
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in KM
};

export const milesToKilometers = miles => {
  if (typeof miles !== 'number' || Number.isNaN(miles)) {
    return null;
  }

  return miles * MILES_TO_KILOMETER;
};

export const localDateString = (dateString) => {
  const date = new Date(dateString);
  const options = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  
  return date.toLocaleDateString('en-GB', options); // Using 'en-GB' for the format: "day month, year"
};

const baseStatusMap = {
  complete: {
    icon: CheckIcon,
    style: 'chipTextCompleted',
    text: 'completed',
    statusText: "Completed"
  },
  pending: {
    icon: ClockIcon,
    style: 'chipTextPending',
    text: 'pending',
    statusText: "Pending"
  },
  progress: {
    icon: HourglassIcon,
    style: 'chipTextInProgress',
    text: 'inProgress',
    statusText: "In Progress"
  },
  assign: {
    icon: AimIcon,
    style: 'chipTextAssign',
    text: 'assign',
    statusText: "Assign"
  },
  delayed: {
    icon: WarningIcon,
    style: 'chipTextDelayed',
    text: 'delayed',
    statusText: "Delayed"
  },
  invoiced:{
    icon: AimIcon,
    style: 'chipTextAssign',
    text: 'assign',
    statusText: "Invoiced"
  },
  archived:{
    icon: AimIcon,
    style: 'chipTextAssign',
    text: 'assign',
    statusText: "Archived"
  }
};

const normalizeStatusKey = status =>
  typeof status === 'string' ? status.toLowerCase().replace(/[\s_-]+/g, '') : '';

const statusAliasMap = {
  complete: 'complete',
  completed: 'complete',
  pending: 'pending',
  pendingapproval: 'pending',
  progress: 'progress',
  inprogress: 'progress',
  inprocess: 'progress',
  assign: 'assign',
  assigned: 'assign',
  awaitingassignment: 'assign',
  delayed: 'delayed',
  overdue: 'delayed',
  invoiced: 'invoiced',
  invoice: 'invoiced',
  archived: 'archived',
  archive: 'archived',
};

export const getStatusInfo = status => {
  const normalized = normalizeStatusKey(status);
  if (!normalized) return null;
  const resolvedKey = statusAliasMap[normalized] || normalized;
  return baseStatusMap[resolvedKey] || null;
};

export const statusMap = baseStatusMap;

export const callNumber = phone => {
  let phoneNumber = phone;
  if (Platform.OS === 'ios') {
    phoneNumber = `telprompt:${phone}`;
  } else {
    phoneNumber = `tel:${phone}`;
  }
  return Linking.openURL(phoneNumber);
};

const countryDialingCodes = {
  'IN': '+91',  // India
  'US': '+1',   // United States
  'GB': '+44',  // United Kingdom
  'CA': '+1',   // Canada
  'AU': '+61',  // Australia
  'DE': '+49',  // Germany
  'FR': '+33',  // France
  'ES': '+34',  // Spain
  'IT': '+39',  // Italy
  // Add more countries here as needed
};

export const getCountryCode = () => {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale;
    const country = safeSplitGet(locale, '-', 1); // Extract country code from locale
    const code = countryDialingCodes[country];
    return code
  } catch (error) {
  }
};

export const openPDF = url => {
  Linking.openURL(url).catch((err) => {
    console.log(err)
  })
};

export const convertToBase64 = async (uri) => {
  try {
    let path = uri;

    // Remove 'file://' prefix on iOS
    if (Platform.OS === 'ios' && uri.startsWith('file://')) {
      path = uri.replace('file://', '');
    }

    // Handle 'ph://' iOS image library URIs
    if (Platform.OS === 'ios' && uri.startsWith('ph://')) {
      path = await RNBlobUtil.fs.asset(uri);
    }

    const base64Data = await RNBlobUtil.fs.readFile(path, 'base64');
    return base64Data;
  } catch (error) {
    
    return null;
  }
};

export const convertRemoteFileToBase64 = async (url) => {
  try {
    const res = await RNBlobUtil.config({ fileCache: true }).fetch('GET', url);
    const base64Data = await res.base64();
    return base64Data;
  } catch (error) {
    console.error('Error converting remote file to base64:', error);
    return null;
  }
};

// export function parseDateTime(isoString) {
//   const date = new Date(isoString);
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, '0'); // months are 0-indexed
//   const day = String(date.getDate()).padStart(2, '0');
//   return `${year}-${month}-${day}`;
// }

export function parseDateTime(dateString) {
  const [datePart] = dateString.split(' '); // Split by space
  const [month, day, year] = datePart.split('/'); // Split by /
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

export function format12HourTime(input) {
  const d = new Date(input);
  if (isNaN(d)) return null;
  let h = d.getHours(), m = d.getMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')}`;
}

export const fetchSimproToken = async () => {
  try {
    const response = await axios.get(config.getSimproDetails);

    const token = response.data?.data?.apiToken;
    const baseUrl = response.data?.data?.apiUrl;
    const companyId = response.data?.data?.companyId;
    const authClientId = response.data?.data?.authClientId;
    const authClientSecret = response.data?.data?.authClientSecret;
    const oauthUrl = response.data?.data?.oauthUrl;

    if (response) {
      await AsyncStorage.multiSet([
        ['simpro_access_token', token],
        ['simpro_base_url', baseUrl],
      ]);

      if (companyId) {
        await AsyncStorage.setItem('simpro_company_id', companyId);
      }
    }
    return { token, baseUrl, companyId, authClientId, authClientSecret, oauthUrl };
  } catch (error) {
    throw error;
  }
};

export const toDateKey = (dateString) => {
  if (!dateString) return null;
  if (dateString.includes('T')) return safeSplitFirst(dateString, 'T');
  const match = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(dateString);
  if (match) return `${match[3]}-${match[1]}-${match[2]}`;
  return dateString.slice(0, 10);
};

export const getDateRange = (date) => ({
  startDate_gte: `${date}T00:00:00.000+0000`,
  startDate_lte: `${date}T23:59:59.999+0000`,
});

export const getFilterKey = (val) => val.replace(/\s+/g, '_')?.toLowerCase();

// Format address for display with comprehensive fallback logic
export const formattedAddress = (siteAddress, data) => {
  const addressData = siteAddress?.address ?? data?.siteAddress?.address ?? data?.address;
  if (!addressData) return 'Address not available';

  const addressParts = [];
  const streetAddress = (
    addressData.address?.replace(/\r\n/g, ', ') ||
    addressData.streetAddress ||
    addressData.street
  )?.trim();

  if (streetAddress) addressParts.push(streetAddress);
  if (addressData?.city && !streetAddress?.toLowerCase()?.includes(addressData?.city?.toLowerCase())) {
    addressParts.push(addressData?.city);
  }
  if (addressData.state) addressParts.push(addressData.state);
  if (addressData.postalCode || addressData.zipCode || addressData.zip) {
    addressParts.push(addressData.postalCode || addressData.zipCode || addressData.zip);
  }
  if (addressData.country) addressParts.push(addressData.country);

  return addressParts.length > 0 ? addressParts.join(', ') : 'Address not available';
};

// Function to handle GPS icon click
export const handleGpsIconPress = (siteAddress, data, name) => {
  const coordinates = extractJobCoordinates(data, siteAddress);
  openGoogleMapsWithDirections(coordinates, name);
};

export function toLocalDateString(dateValue) {
  const d = new Date(dateValue);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function toLocalDateTimeString(dateValue) {
  if (!dateValue) return null;
  const d = new Date(dateValue);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${day}T${hh}:${mm}:${ss}`;
}

export function nowLocalISOString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${day}T${hh}:${mm}:${ss}`;
}
