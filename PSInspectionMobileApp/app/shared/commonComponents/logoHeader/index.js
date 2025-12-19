import React, {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {Image, Pressable, View} from 'react-native';
import {Appbar, Button, IconButton, Portal, useTheme} from 'react-native-paper';

import useThemedStyles from '../../utils/theme/useThemedStyles';
import createComponentStyles from './styles';

import NotificationIcon from '../../../assets/SVG/notificationIcon';
import LogoIcon from '../../../assets/images/Logo.png';
import FilterIcon from '../../../assets/SVG/FilterIcon';
import {useQuery} from '@apollo/client';
import AllGraphqlConstant from '../../graphQl/allGraphQlConstants';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LogoHeader({
  navigation,
  showNotificationIcon = true,
  showFilter = false,
  callback,
  showShadow = false,
  isFilterVisible,
  showSaveButton = false,
  isLoading = false,
  externalStyle,
  children,
}) {
  const componentStyles = useThemedStyles(createComponentStyles);
  const theme = useTheme();
  const [userId, setUserId] = useState();
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const {
    buttonContainer,
    appBarShadow,
    imageStyle,
    iconRow,
    filterContainer,
    filterOverlay,
    backdrop,
  } = componentStyles || {};

  const fetchUserId = async () => {
    const id = await AsyncStorage.getItem('userId');
    if (id) setUserId(id);
  };

  const {
    data: notificationsData,
    loading,
    refetch,
  } = useQuery(AllGraphqlConstant.GET_USER_NOTIFICATION, {
    variables: { userId },
    skip: !userId,
  });

  const unread = notificationsData?.allnotificationss?.notificationss?.some(n => !n.markAsRead);

  const composeHeaderProps = {
    style: [buttonContainer, showShadow ? appBarShadow : {}],
    statusBarHeight: 0,
    elevated: showShadow,
  };

  useEffect(() => {
    fetchUserId();
  }, []);

  const handleFilterDismiss = () => {
    if (!isFilterVisible || !showFilter) {
      return;
    }
    callback?.();
  };

  return (
    <Appbar.Header {...composeHeaderProps} style={{ zIndex: 2, justifyContent: 'space-between', backgroundColor: theme.dark ? theme.colors.gray4 : theme.colors.surface }}>
      <Image source={LogoIcon} style={imageStyle} />
      <View style={iconRow}>
        {showFilter && <IconButton icon={() => <FilterIcon />} onPress={callback} style={componentStyles.spacing} containerColor='transparent'/>}
        {showNotificationIcon && (
          <IconButton
            icon={() => <NotificationIcon getNotification={unread ?? false} />}
            onPress={() => navigation.navigate('Notifications')}
            style={componentStyles.spacing}
            containerColor='transparent'
          />
        )}
        {showSaveButton && (
          <Button
            mode="text"
            labelStyle={theme.fonts.ttCommonsProSemiBoldNormal}
            onPress={callback}
            loading={isLoading}
            compact={true}>
            {translations?.save}
          </Button>
        )}
      </View>

      {showFilter && isFilterVisible && (
        <Portal>
          <View pointerEvents="box-none" style={filterOverlay}>
            <Pressable style={backdrop} onPress={handleFilterDismiss} />
            <View style={[filterContainer, externalStyle]}>{children}</View>
          </View>
        </Portal>
      )}
    </Appbar.Header>
  );
}
