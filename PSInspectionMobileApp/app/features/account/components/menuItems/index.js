import React, {Fragment, useContext, useMemo} from 'react';
import {Linking, View} from 'react-native';
import {Divider, List, useTheme} from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {useToast} from 'react-native-toast-notifications';
import {useSelector, useStore} from 'react-redux';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

import {Profile, ChangePassword, PsInspectionIcon, ContactUs, RightArrow, NotificationPreferenceIcon} from '../icons';
import LogoutButton from '../logoutButton';
import SavedAddress from '../../../../assets/SVG/savedAddress';
import Client from '../../../../shared/graphQl/apolloClient';
import FaqIcon from '../icons/faqIcon';
import {persistor} from '../../../../shared/store/store';
import {WebUrl} from '../../../../shared/config';
import AllGraphqlConstant from '../../../../shared/graphQl/allGraphQlConstants';
import { useMutation } from '@apollo/client';
import useManualOfflineMode from '../../../../shared/hooks/useManualOfflineMode';
import useIsOffline from '../../../../shared/hooks/useIsOffline';
import { clearWatermelonData } from '../../../../shared/database/utils/resetDatabase';

const MENU_ITEMS = [
  {
    title: 'profile',
    leftIcon: Profile,
    rightIcon: RightArrow,
    navigationPath: 'EditProfile',
  },
  {
    title: 'savedAddress',
    leftIcon: SavedAddress,
    rightIcon: RightArrow,
    navigationPath: 'SiteList',
    params: 'accountScreen',
  },
  {
    title: 'FAQ',
    leftIcon: FaqIcon,
    rightIcon: RightArrow,
    navigationPath: 'FaqScreen',
  },
  {
    title: 'notificationPreferences',
    leftIcon: NotificationPreferenceIcon,
    rightIcon: RightArrow,
    navigationPath: 'NotificationPreference',
  },
  {
    title: 'changePassword',
    leftIcon: ChangePassword,
    rightIcon: RightArrow,
    navigationPath: 'SetPassword',
    params: 'resetpassword',
  },
  {
    title: 'aboutPsInspection',
    leftIcon: PsInspectionIcon,
    rightIcon: RightArrow,
    // navigation: 'About',
    redirectPath: `${WebUrl}/psinspections/`,
  },
  {
    title: 'contactUs',
    leftIcon: ContactUs,
    rightIcon: RightArrow,
    navigationPath: 'ContactUs',
    // redirectPath:`${WebUrl}/contact-us/`
  },
];

export default function MenuItems({navigation}) {
  const theme = useTheme();
  const toast = useToast();
  const componentStyles = useThemedStyles(createComponentStyles);
 
  const userDetails = useSelector(state => state.users.userDetails);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const [updateUserMutation] = useMutation(AllGraphqlConstant.UPDATE_USER);

  const isCurrentUserInspector = userDetails?.roles === 'inspector';
  const isCurrentUserNotInspector = userDetails?.roles !== 'inspector' ;
  const isCurrentUserAdmin = userDetails?.roles === 'admin'

  const asyncStore = useStore();
  const { isManualOffline } = useManualOfflineMode();
  const networkOffline = useIsOffline(isManualOffline);
  const isOfflineCheck = useIsOffline();
  const isOffline = isCurrentUserNotInspector ? isOfflineCheck : isManualOffline || networkOffline;

  const {menuContainer, divider, listItem, listItemContentStyle, iconStyle} = componentStyles || {};

  // eslint-disable-next-line react/no-unstable-nested-components
  const renderIcon = icon => props => <List.Icon {...props} icon={icon} style={iconStyle} />;

  const updateUser = async () => {
    try {
      await updateUserMutation({
        variables: {
          id: userDetails?._id,
          updates: {
            profile_UPDATE: {
              isOnline: false,
            },
          },
        },
      });
    } catch (error) {
      throw error;
    }
  };

  const handleLogout = async () => {
    if (isOffline) {
      toast.show('You are currently offline. Please reconnect to the internet to log out.', {
        type: 'warning',
        placement: 'top',
      });
      return;
    }

    try {
      await updateUser()
      navigation.reset({
        index: 0,
        routes: [{name: 'Login'}],
      });
      await AsyncStorage.clear();
      await clearWatermelonData();
      asyncStore.dispatch({type: 'USER_LOGOUT'});

      // Reset Redux store (flush + purge)
      await persistor.flush(); // ensures all writes done
      await persistor.purge(); // clears persisted store

      Client.resetStore();
    } catch (error) {
      toast.show(error?.data?.message || 'Unable to logout. Please try again.', {type: 'danger'});
    }
  };

  return (
    <View style={menuContainer}>
      {MENU_ITEMS.filter(item => {
        if (isCurrentUserInspector) {
          return item.title !== 'savedAddress' && item.title !== 'profile' && item.title !== 'changePassword';
        }
        if (isCurrentUserAdmin) {
          return item.title !== 'savedAddress' && item.title !== 'contactUs' && item.title !== "FAQ"
        }
        return true;
      }).map(({title, leftIcon, rightIcon, navigationPath, redirectPath, params = {}}) => (
        <Fragment key={title}>
          <List.Item
            title={translations?.[title]}
            left={renderIcon(leftIcon)}
            right={renderIcon(rightIcon)}
            onPress={() => {
              navigationPath && navigation.navigate(navigationPath, params);
              redirectPath && Linking.openURL(redirectPath).catch(err => console.error("Couldn't load page", err));
            }}
            titleStyle={[
              theme.fonts.ttCommonsProMediumLarge,
              {color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor},
            ]}
            style={listItem}
            contentStyle={listItemContentStyle}
          />
          <Divider style={divider} />
        </Fragment>
      ))}

      <LogoutButton titleStyle={theme.fonts.ttCommonsProMediumLarge} listStyle={listItem} onLogout={handleLogout} />
    </View>
  );
}
