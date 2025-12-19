import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// Add a request interceptor
axios.interceptors.request.use(
  async function (config) {
    // Prevent recursion: don't fetch token for the token-fetching request
    if (config.url === config.getSimproDetails) {
      return config;
    }

    let simproToken = await AsyncStorage.getItem('simpro_access_token');
    let simproBaseUrl = await AsyncStorage.getItem('simpro_base_url');

    if (simproBaseUrl && config.url.includes(simproBaseUrl)) {
      config.headers['Authorization'] = `Bearer ${simproToken}`;
      config.headers['Content-Type'] = 'application/json';
    } else {
      let token = await AsyncStorage.getItem('token');
      let userId = await AsyncStorage.getItem('userId');
      config.headers['x-auth-token'] = token;
      config.headers['x-user-id'] = userId;
    }
    return config;
  },
  function (error) {
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  function (response) {
    return response;
  },
  async function (error) {
    return Promise.reject(error);
  },
);
