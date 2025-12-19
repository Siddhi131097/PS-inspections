import React from 'react';
import {SafeAreaView, ScrollView} from 'react-native';
import {Text} from 'react-native-paper';

import UserProfile from '../../shared/commonComponents/userprofile';
import MenuItems from './components/menuItems';

import LogoHeader from '../../shared/commonComponents/logoHeader';

import useThemedStyles from '../../shared/utils/theme/useThemedStyles';
import {ThemeContext} from '../../shared/utils/theme/themeContext';
import createComponentStyles from './styles';

import {useSelector} from 'react-redux';

export default function Account({navigation}) {
  const userDetails = useSelector(state => state.users.userDetails);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const componentStyles = useThemedStyles(createComponentStyles);
  const {flex1, container, version, contentContainer, commonContainerColor} = componentStyles || {};
  
  return (
    <SafeAreaView style={flex1}>
      <LogoHeader navigation={navigation} showShadow />

      <ScrollView
        style={container}
        contentContainerStyle={[contentContainer, commonContainerColor]}
        showsVerticalScrollIndicator={false}>
        {/* Notification Icon */}
        {/* Profile Component */}
        <UserProfile profilePhoto={userDetails?.userProfilePic} />
        {/* Menu Items */}
        <MenuItems navigation={navigation} />
        {/* Version Number */}
        <Text style={version} variant="ttCommonsProRegularSmall">
          {translations?.version} 1.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
