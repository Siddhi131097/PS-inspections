import React, { useEffect, useRef, useState} from 'react';
import { StyleSheet, View, StatusBar, AppState, Image, Platform} from 'react-native';
import {NavigationContainer, useFocusEffect} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNBootSplash from 'react-native-bootsplash';
import NetInfo from '@react-native-community/netinfo';
import '../shared/appInterceptor';
import branch from 'react-native-branch';
import MainNavigation from './stackNavigation/mainNavigation';
import FastImage from 'react-native-fast-image';
import SplashGif from '../assets/GIF/ps_gif.gif';
import {getAdjustedStyles, fetchSimproToken} from '../shared/utils/helper/function';
import {useTheme} from 'react-native-paper';
import { useGetTranslationsQuery } from '../shared/api/authServices';
import { setAppLanguage, setAppTranslation } from '../shared/store/slices/translationSlice';
import { setUserDetails } from '../shared/store/userSlice';
import { useDispatch, useSelector } from 'react-redux';
import useNotificationHandler from '../shared/hook/useNotificationHandler';
import { OneSignal } from 'react-native-onesignal';
import Client from '../shared/graphQl/apolloClient';
import AllGraphqlConstant from '../shared/graphQl/allGraphQlConstants';
import { navigate, navigationRef, reset } from '../shared/utils/helper/navigationService';
import { useMutation } from '@apollo/client';
import ensureOneSignalInitialized from '../shared/utils/helper/initializeOneSignal';
import {safeFirst} from '../shared/utils/helper/safeArrayAccess';

const DEFAULT_LANGUAGE = 'en';
const RootNavigator = () => {
  // const {setAppTranslation, currentTheme} = useContext(ThemeContext);
  const [currentScreen, setCurrentScreen] = useState('Login');
  const [showSplashScreen, setSplashScreen] = useState(true);
  const [pendingBranchData, setPendingBranchData] = useState(null);
  const [isNavigationReady, setIsNavigationReady] = useState(false);

  const [updateUserMutation] = useMutation(AllGraphqlConstant.UPDATE_USER);
  const userDetails = useSelector(state => state?.users?.userDetails);
  
  const lastBranchAction = useRef(null); // outside component or state

  // const paperTheme = customTheme(currentTheme);
  const theme = useTheme();
  const dispatch = useDispatch();
  
  useNotificationHandler(); //handle in app notification of chat

  const { data: appTranslation } = useGetTranslationsQuery();

  const handleAppStateChange = async (nextAppState) => {
    if (!userDetails?._id) return;

    try {
      await updateUserMutation({
        variables: {
          id: userDetails._id,
          updates: {
            profile_UPDATE: {
              isOnline: nextAppState === 'active',
            },
          },
        },
      });
    } catch (err) {
      throw err
    }
  };


  const getUserToken = async () => {
    try {
      const [isVisited, lastVisited, notVerify, userToken] = await Promise.all([
        AsyncStorage.getItem('isVisited'),
        AsyncStorage.getItem('lastVisited'),
        AsyncStorage.getItem('notVerify'),
        AsyncStorage.getItem('userToken'),
      ]);
      if (isVisited !== null) {
        setCurrentScreen(notVerify !== null ? 'Verification' : 'Home');
      } else if (userToken && lastVisited === "Login") {
        setCurrentScreen('Home');
      } else {
        setCurrentScreen(lastVisited);
      }
    } catch (error) {
      setCurrentScreen('Login');
    }
  };

  const fetchUserDataDuringSplash = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      // Check network connectivity
      const netState = await NetInfo.fetch();
      const isOnline = netState?.isConnected && (netState.isInternetReachable ?? true);
      if (!isOnline) return;

      // Fetch user profile data
      const { data: userDataResponse } = await Client.query({
        query: AllGraphqlConstant.GET_USER_PROFILE,
        variables: { id: userId },
        fetchPolicy: 'network-only',
      });

      const apiUser = userDataResponse?.getusers?.users;
      const userData = Array.isArray(apiUser) ? safeFirst(apiUser) : apiUser;

      if (userData) {
        // Fetch profile picture if available
        let profilePictureFromDb = null;
        if (userData?.profile?.profilePictureId) {
          try {
            const { data: userProfilePhoto } = await Client.query({
              query: AllGraphqlConstant.GET_MEDIA,
              variables: { id: userData.profile.profilePictureId },
            });
            profilePictureFromDb = userProfilePhoto?.getmedia?.media;
          } catch (error) {
            // Profile picture fetch failed, continue without it
            console.log('Profile picture fetch failed:', error);
          }
        }

        // Dispatch user data to Redux store
        dispatch(setUserDetails({ userProfilePic: profilePictureFromDb, ...userData }));

        // Fetch Simpro token if needed
        try {
          await fetchSimproToken();
        } catch (error) {
          // Simpro token fetch failed, continue
          console.log('Simpro token fetch failed:', error);
        }
      }
    } catch (error) {
      // User data fetch failed, continue without it
      console.log('User data fetch during splash failed:', error);
    }
  };

  let unsubscribe;

  function setupBranchListener() {
    unsubscribe = branch.subscribe(({ error, params, uri }) => {
  
      if (error) {
        return error;
      }
  
      // If it's not a Branch link, ignore
      if (!params['+clicked_branch_link']) return;
  
      // Extract deep link data
      const screen = params?.screen;
      const email = params?.value;
      const jobId = params?.jobId;
  
      // Store Branch data for navigation
      const branchData = { screen, email, jobId };
      
      // If navigation is ready, navigate immediately
      if (navigationRef.isReady()) {
        handleBranchNavigation(branchData);
      } else {
        // Otherwise, store it for later when navigation is ready
        setPendingBranchData(branchData);
      }
    });
  }

  function handleBranchNavigation(branchData) {
    const {screen, email, jobId} = branchData;
    const navKey = `${screen}-${email || jobId || ''}`;

    if (lastBranchAction.current === navKey) {
      return;
    }
    lastBranchAction.current = navKey;

    if (screen === 'SetPassword' && email) {
      reset({
        index: 0,
        routes: [{ name: 'SetPassword', params: { email } }],
      });
      setPendingBranchData(null);
      return;
    }

    // Navigate to Job completion screen
    if (screen === 'JobCompletionSummary' && jobId) {
      reset({
        index: 0,
        routes: [{ name: 'JobCompletionSummary', params: { jobId } }],
      });
      setPendingBranchData(null);
      return;
    }
  
    // You can handle other screens similarly here...
  }
  
  function cleanupBranchListener() {
    if (unsubscribe) {
      unsubscribe();
    }
  }

  useEffect(() => {
    ensureOneSignalInitialized();
    const openedListener = OneSignal.Notifications.addEventListener(
      'click',
      async (event) => {
        const data = event.notification.additionalData;

        if (data.jobId) {
          navigate('JobDetails', { jobId: data.jobId });
        }

        if (data.senderId && data.userId) {
          const { data: roomData } = await Client.query({
            query: AllGraphqlConstant.GET_ROOM_ID_FROM_USERS,
            variables: {
              userIds: [data.senderId, data.userId],
            },
          });
          const roomDataNew = roomData?.allroomss?.roomss;
          const firstRoom = safeFirst(roomDataNew);
          const otherUser = firstRoom?.userData?.find(user => user?._id !== data.userId);

          let userImageUrl;
          if (otherUser?.profile?.profilePictureId) {
            const { data: userImageApiResponse } = await Client.query({
              query: AllGraphqlConstant.GET_MEDIA,
              variables: {
                id: otherUser?.profile?.profilePictureId,
              },
              skip: !otherUser?.profile?.profilePictureId,
            });
            userImageUrl = userImageApiResponse?.getmedia?.media?.fileUrl;
          }

          if (roomDataNew && firstRoom) {
            navigate('ChatScreen', {
              roomId: firstRoom?._id,
              dataOfOtherUser: {
                ...otherUser,
                profileImageUrl: userImageUrl,
              },
            });
          }
        }
      }
    );
    // Clean up listener on unmount
    return () => {
      OneSignal.Notifications.removeEventListener('click', openedListener);
    };
  }, [])

  useEffect(() => {
    let isSubscribed = false;

    if (!isSubscribed) {
      setupBranchListener();
      isSubscribed = true;
    }

    return () => {
      cleanupBranchListener();
      isSubscribed = false;
    };
  }, []);

  useEffect(() => {
    const initializeApp = async () => {
      const start = Date.now();
      const tasks = [getUserToken(), fetchUserDataDuringSplash()];
      try {
        const startTime = Date.now();
        const MIN_GIF_DISPLAY_TIME = 800;
        const MAX_INIT_TIME = 3000; // Maximum time to wait for initialization
        
        // Start all initialization tasks in parallel
        const initTasks = [
          getUserToken(),
          fetchUserDataDuringSplash(), // Load user data during splash
        ];
        
        // Hide native splash and show GIF
        const hideSplashPromise = RNBootSplash.hide({ fade: true, duration: 300 }).catch(error => {
          console.warn('[Splash] Failed to hide native splash', error);
        });
        const hideSplashTimeout = new Promise(resolve => setTimeout(resolve, 1500));

        // Wait for splash to hide (with safety timeout so we never hang)
        await Promise.race([hideSplashPromise, hideSplashTimeout]);
        
        // Wait for initialization tasks with timeout
        const initPromise = Promise.all(initTasks);
        const timeoutPromise = new Promise(resolve => setTimeout(resolve, MAX_INIT_TIME));
        
        await Promise.race([initPromise, timeoutPromise]);
        
        // Calculate elapsed time and ensure minimum GIF display
        const elapsedAfterSplash = Date.now() - startTime;
        const remainingTime = MIN_GIF_DISPLAY_TIME - elapsedAfterSplash;
        
        if (remainingTime > 0) {
          await new Promise(resolve => setTimeout(resolve, remainingTime));
        }
      } catch (err) {
        console.error('[Splash] init error', err);
      } finally {
        setSplashScreen(false);
      }
    };
    initializeApp();
  }, []);

  useEffect(() => {
    if (pendingBranchData && navigationRef.isReady()) {
      handleBranchNavigation(pendingBranchData);
    }
  }, [isNavigationReady, pendingBranchData]);

  const setLanguages = async language => {
    await AsyncStorage.setItem('AppLanguage', language);
    dispatch(setAppLanguage(language))
  };

  const initializeAppLanguage = async () => {
    let currentLanguage = await AsyncStorage.getItem('AppLanguage');
    if (currentLanguage) {
      setLanguages(currentLanguage);
    } else {
      setLanguages(DEFAULT_LANGUAGE);
    }
  };

  useEffect(() => {
    if (appTranslation) {
      delete appTranslation.data._id;
      dispatch(setAppTranslation(appTranslation.data));
      initializeAppLanguage();
    }
  }, [appTranslation])

  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove(); // ✅ This is the correct way to clean up now
    };
  }, []);

  if (showSplashScreen) {
    return (
      <View style={styles.loaderContainer}>
        <StatusBar backgroundColor={theme.colors.whiteColor} barStyle={'dark-content'} />
          <FastImage style={styles.imageSize} source={SplashGif} />
      </View>
    );
  }

  return (
    <NavigationContainer 
      ref={navigationRef}
      onReady={() => setIsNavigationReady(true)}
    >
      <MainNavigation currentScreen={currentScreen} />
    </NavigationContainer>
  );
};

export default RootNavigator;

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
  },
  imageSize: {
    height: getAdjustedStyles(104),
    width: getAdjustedStyles(106),
  },
});
