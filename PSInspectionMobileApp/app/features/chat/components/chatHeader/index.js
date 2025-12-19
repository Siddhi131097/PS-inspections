import React, {useEffect, useState} from 'react';
import {View} from 'react-native';
import {Avatar, Text} from 'react-native-paper';
import {useSelector} from 'react-redux';
import {useSubscription} from '@apollo/client';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';
import AllGraphqlConstant from '../../../../shared/graphQl/allGraphQlConstants';

export default function ChatHeader({profileData}) {
  const [isOnline, setIsOnline] = useState(false);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const componentStyles = useThemedStyles(createComponentStyles);
  const {profileContainer, userNameStyle, statusTextStyle} = componentStyles || {};

  const firstName = profileData?.profile?.firstName ?? profileData?.customerProfile?.profile?.firstName;
  const lastName = profileData?.profile?.lastName ?? profileData?.customerProfile?.profile?.lastName;
  const personName = [firstName, lastName].filter(Boolean).join(' ');
  const companyName =
    personName ||
    profileData?.profile?.name ||
    profileData?.customerProfile?.profile?.name ||
    profileData?.companyData?.name ||
    profileData?.company?.name ||
    profileData?.customerProfile?.companyData?.name ||
    '';

  // 📡 Subscribe to user presence
  useSubscription(AllGraphqlConstant.UPDATE_USER_SUBSCRIPTION, {
    variables: { id: profileData?._id },
    onData: ({ data }) => {
      const onlineStatus = data?.data?.userupdateId?.profile?.isOnline;
      setIsOnline(onlineStatus);
    },
    onError: error => console.log('User Subscription error: ', error),
  });

  return (
    <View style={profileContainer}>
      {profileData?.profileImageUrl ? (
        <Avatar.Image size={36} source={{uri: profileData?.profileImageUrl}} />
      ) : (
        <Avatar.Text size={36} label={companyName?.charAt(0).toUpperCase() ?? 'A'} />
      )}

      <View>
        <Text variant="ttCommonsProSemiNormal" style={userNameStyle}>
          {`${companyName}`}
        </Text>
        <Text variant="ttCommonsProRegularSmall" style={statusTextStyle}>
          {isOnline ? translations?.online : translations?.offline}
        </Text>
      </View>
    </View>
  );
}
