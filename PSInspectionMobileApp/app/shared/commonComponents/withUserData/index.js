import React, {useEffect, useState, useRef, useCallback, useMemo} from 'react';
import {useLazyQuery, useQuery} from '@apollo/client';
import {useDispatch} from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

import AllGraphqlConstant from '../../graphQl/allGraphQlConstants';
import {setUserDetails} from '../../store/userSlice';
import LoadingScreen from '../loadingScreen';
import {fetchSimproToken} from '../../utils/helper/function';
import { safeFirst } from '../../utils/helper/safeArrayAccess';

export default function WithUserData(Component) {
  const EnhancedComponent = props => {
    const USER_ID_STORAGE_KEY = 'userId';
    const USER_DATA_CACHE_KEY = 'cachedUserData';

    const [userId, setUserId] = useState(null);
    const [cachedUserData, setCachedUserData] = useState(null);
    const [cachedProfilePic, setCachedProfilePic] = useState(null);
    const wasOfflineRef = useRef(false);
    const dispatch = useDispatch();

    const [fetchUserDetails, {data, loading}] = useLazyQuery(AllGraphqlConstant.GET_USER_PROFILE, {
      fetchPolicy: 'network-only',
    });

    const apiUser = data?.getusers?.users;
    const userData = Array.isArray(apiUser) ? safeFirst(apiUser) : apiUser;

    const {data: userProfilePhoto} = useQuery(AllGraphqlConstant.GET_MEDIA, {
      skip: !userData?.profile?.profilePictureId,
      variables: {
        id: userData?.profile?.profilePictureId,
      },
    });

    const profilePictureFromDb = userProfilePhoto?.getmedia?.media;

    const fetchAllUserData = useCallback(async id => {
      const netState = await NetInfo.fetch();
      const isOnline = netState?.isConnected && (netState.isInternetReachable ?? true);
      if (!isOnline) return;

      await fetchUserDetails({variables: {id}});
      await fetchSimproToken();
    }, [fetchUserDetails]);

    const persistCachedUserPayload = useCallback(async payload => {
      try {
        await AsyncStorage.setItem(USER_DATA_CACHE_KEY, JSON.stringify(payload));
      } catch (error) {
        console.warn('Failed to cache user data', error);      
      }
    }, [USER_DATA_CACHE_KEY]);

    const handleInitialLoad = useCallback(async () => {
      try {
        const entries = await AsyncStorage.multiGet([USER_ID_STORAGE_KEY, USER_DATA_CACHE_KEY]);
        const storedUserId = entries.find(([key]) => key === USER_ID_STORAGE_KEY)?.[1];
        const cachedPayloadRaw = entries.find(([key]) => key === USER_DATA_CACHE_KEY)?.[1];

        if (cachedPayloadRaw) {
          try {
            const parsedPayload = JSON.parse(cachedPayloadRaw);
            setCachedUserData(parsedPayload?.userData ?? null);
            setCachedProfilePic(parsedPayload?.userProfilePic ?? null);
          } catch (error) {
            console.warn('Failed to parse cached user payload during init', error);
          }
        }

        if (!storedUserId) return;

        setUserId(storedUserId);
        await fetchAllUserData(storedUserId);
      } catch (error) {
        console.warn('Failed to restore cached user data', error);
      }
    }, [fetchAllUserData, USER_ID_STORAGE_KEY, USER_DATA_CACHE_KEY]);

    const handleNetworkChange = useCallback(async state => {
      const isOnline = state?.isConnected && (state.isInternetReachable ?? true);
      const wasOffline = wasOfflineRef.current;

      if (wasOffline && isOnline && userId) {
        await fetchAllUserData(userId);
      }

      wasOfflineRef.current = !isOnline;
    }, [fetchAllUserData, userId]);

    useEffect(() => {
      handleInitialLoad();

      NetInfo.fetch().then(state => {
        const isOnline = state?.isConnected && (state.isInternetReachable ?? true);
        wasOfflineRef.current = !isOnline;
      });

      const unsubscribe = NetInfo.addEventListener(handleNetworkChange);
      return () => unsubscribe();
    }, [handleInitialLoad, handleNetworkChange]);

    const resolvedUserData = useMemo(() => userData ?? cachedUserData, [userData, cachedUserData]);
    const resolvedProfilePicture = useMemo(
      () => profilePictureFromDb ?? cachedProfilePic,
      [profilePictureFromDb, cachedProfilePic],
    );

    useEffect(() => {
      if (!resolvedUserData) return;

      dispatch(setUserDetails({userProfilePic: resolvedProfilePicture, ...resolvedUserData}));
    }, [resolvedUserData, resolvedProfilePicture, dispatch]);

    useEffect(() => {
      if (!userData) return;

      setCachedUserData(userData);
      setCachedProfilePic(profilePictureFromDb ?? null);

      persistCachedUserPayload({
        userData,
        userProfilePic: profilePictureFromDb ?? null,
        updatedAt: Date.now(),
      });
    }, [userData, profilePictureFromDb, persistCachedUserPayload]);

    const refetchUserData = useCallback(() => {
      if (userId) return fetchAllUserData(userId);
    }, [userId, fetchAllUserData]);

    const composeProps = {
      ...props,
      userData: resolvedUserData,
      refetchUserData,
    };

    if (loading) {
      return <LoadingScreen />;
    }

    return <Component {...composeProps} />;
  };

  return EnhancedComponent;
}
