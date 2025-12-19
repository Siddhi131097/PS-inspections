import React, {useCallback, useMemo, useEffect, useRef} from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {getFocusedRouteNameFromRoute} from '@react-navigation/native';
import NetInfo from '@react-native-community/netinfo';

// Screens
import HomeScreenStack from '../stackNavigation/homeScreenStack';
import AccountScreenStack from '../stackNavigation/accountScreenStack';
import CreateJobScreenStack from '../stackNavigation/createJobScreenStack';
import ProfileScreenStack from '../stackNavigation/profileScreenStack';
import ChatScreenStack from '../stackNavigation/chatScreenStack';

import WithUserData from '../../shared/commonComponents/withUserData';
import CustomTabBar from './customTabBar';
import UserProfileScreenStack from '../stackNavigation/userProfileScreenStack';

const BottomTab = createBottomTabNavigator();

const BOTTOM_TABS_CONFIG = [
  {
    key: 'home',
    name: 'HomeTab',
    component: HomeScreenStack,
  },
  {
    key: 'Customer',
    name: 'CustomerTab',
    component: UserProfileScreenStack,
    initialParams: { type: 'customer' },
  },
  {
    key: 'Inspector',
    name: 'InspectorTab',
    component: UserProfileScreenStack,
    initialParams: { type: 'inspector' },
  },
  {
    key: 'Profile',
    name: 'ProfileTab',
    component: ProfileScreenStack,
  },
  {
    key: 'create-job',
    name: 'CreateJobTab',
    component: CreateJobScreenStack,
  },
  {
    key: 'chat-list',
    name: 'ChatListTab',
    component: ChatScreenStack,
  },
  {
    key: 'Account',
    name: 'AccountTab',
    component: AccountScreenStack,
  },
];

const HIDDEN_TAB_BAR_SCREENS = [
  'Notifications',
  'EditProfile',
  'CreateJobLocationSelection',
  'SetPassword',
  'ChatScreen',
  'selectInspector',
  'EditAddressUserProfile',
  'SiteList',
  'FaqScreen',
  'JobCompletion',
  'JobCompletionSummary',
  'PhotoUpload'
];

function BottomTabs({userData, route, navigation, refetchUserData, ...rest}) {

  const wasOfflineRef = useRef(false);

  useEffect(() => {
    const checkInitialNetwork = async () => {
      const state = await NetInfo.fetch();
      const isOnline = state?.isConnected && (state.isInternetReachable ?? true);
      wasOfflineRef.current = !isOnline;
    };

    checkInitialNetwork();

    const unsubscribe = NetInfo.addEventListener(async state => {
      const isOnline = state?.isConnected && (state.isInternetReachable ?? true);
      const wasOffline = wasOfflineRef.current;

      if (wasOffline && isOnline && refetchUserData) {
        try {
          await refetchUserData();
        } catch (err) {
          throw err
        }
      }

      wasOfflineRef.current = !isOnline;
    });

    return () => unsubscribe();
  }, [refetchUserData]);
  
  const tabs = useMemo(
    () =>
      userData?.roles === 'customer' || 
      userData?.roles === 'admin'
        ? BOTTOM_TABS_CONFIG
        : BOTTOM_TABS_CONFIG.filter(tab => tab.name !== 'CreateJobTab'),
    [userData],
  );
  // const tabs = useMemo(() => BOTTOM_TABS_CONFIG, []);

  const renderTabBar = useCallback(props => {
    const {state} = props;

    const currentRoute = state.routes[state.index];
    const focusedRouteName = getFocusedRouteNameFromRoute(currentRoute) || currentRoute.name;

    const filteredHiddenTabBarScreens = userData?.roles === 'inspector'
        ? HIDDEN_TAB_BAR_SCREENS.filter(screen => screen !== 'EditProfile')
        : HIDDEN_TAB_BAR_SCREENS;

    
    if (filteredHiddenTabBarScreens.includes(focusedRouteName)) {
      return null;
    }

    return <CustomTabBar {...props} userData={userData} />;
  }, [userData]);

  const screenComponents = useMemo(
    () =>
      BOTTOM_TABS_CONFIG.reduce((acc, {key, component: Component}) => {
        acc[key] = props => <Component {...props} />;
        return acc;
      }, {}),
    [],
  );

  return (
    <BottomTab.Navigator screenOptions={{headerShown: false}} tabBar={renderTabBar}>
      {tabs.map(({key, name , initialParams}) => (
        <BottomTab.Screen key={key} name={name} component={screenComponents[key]} initialParams={initialParams}/>
      ))}
    </BottomTab.Navigator>
  );
}

export default WithUserData(BottomTabs);
