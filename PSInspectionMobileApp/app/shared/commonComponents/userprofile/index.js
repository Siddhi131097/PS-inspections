import React from 'react';
import {Pressable, View} from 'react-native';
import {Avatar, Icon, Surface, Text, useTheme} from 'react-native-paper';
import {useSelector} from 'react-redux';
import {useRoute} from '@react-navigation/native';

import useThemedStyles from '../../utils/theme/useThemedStyles';
import createComponentStyles from './styles';

import CameraIcon2 from '../../../assets/SVG/CameraIcon2';
import {mediaSelectionService} from '../../utils/helper/image-upload';
import { safeFirst } from '../../utils/helper/safeArrayAccess';

export default function UserProfile({ profilePhoto, onChange, handleImageUpload, userData, style, children }) {
  const theme = useTheme();
  const route = useRoute();
  const isOnEditProfilePage = route?.name === 'EditProfile';

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const componentStyles = useThemedStyles(createComponentStyles);
  const {
    profileSection,
    avatarContainer,
    avatar,
    avatarLabelStyle,
    userInfo,
    userEmail,
    circleBackground,
    cameraIconContainer,
  } = componentStyles || {};

  const userDetails = useSelector(state => state.users.userDetails);

  const {profile = {}, emails = [], company = {}} = userData || userDetails || {};
  const {firstName, lastName ,name} = profile;
  const email = safeFirst(emails)?.address || translations?.noEmailProvided;

  const displayFirstName = firstName || '';
  const displayLastName = lastName || '';

  const fullName =
  displayFirstName && displayLastName
  ? `${displayFirstName} ${displayLastName}`
  : displayFirstName || displayLastName || name || company?.name;

  // TODO:Open bottom sheet with 2 options camera and gallery
  const handlePressUploadPhoto = async () => {
    try {
      const mediaSelectionResponse = await mediaSelectionService.handleMediaSelection({});
      onChange(mediaSelectionResponse);

      // 👇 immediately upload
      if (typeof handleImageUpload === 'function') {
        handleImageUpload(mediaSelectionResponse);
      }
    } catch (error) {
      console.log('%c Line:49 🎂 error', 'color:#6ec1c2', error);
    }
  };

  return (
    <Surface mode="flat" style={[profileSection, style]} elevation={1}>
      <View style={avatarContainer}>
        {isOnEditProfilePage ? (
          <Pressable onPress={handlePressUploadPhoto}>
            <View style={circleBackground}>
              {profilePhoto?.fileUrl ?? profilePhoto?.path ? (
                <Avatar.Image style={avatar} size={70} source={{uri: profilePhoto?.fileUrl ?? profilePhoto?.path}} />
              ) : (
                <Avatar.Text style={avatar} label={fullName?.charAt(0) || 'U'} labelStyle={avatarLabelStyle} />
              )}
              <View style={cameraIconContainer}>
                <Icon source={CameraIcon2} iconColor="white" />
              </View>
            </View>
          </Pressable>
        ) : (
          <View style={circleBackground}>
            {profilePhoto?.fileUrl ?? profilePhoto?.path ? (
              <Avatar.Image style={avatar} size={70} source={{uri: profilePhoto?.fileUrl ?? profilePhoto?.path}} />
            ) : (
              <Avatar.Text style={avatar} label={fullName?.charAt(0) || 'U'} labelStyle={avatarLabelStyle} />
            )}
          </View>
        )}
        <View style={userInfo}>
          <Text variant="ttCommonsProSemiMedium" style={{color: theme.dark ? theme.colors.whiteColor : theme?.colors?.blackColor, flexWrap: 'wrap'}}>{`${fullName}`}</Text>
          <Text style={[userEmail,{color:theme.dark ? theme.colors.whiteColor : theme?.colors?.blackColor}]} variant="ttCommonsProRegularMedium">
            {email}
          </Text>
          
          {children}
        </View>
      </View>
    </Surface>
  );
}
