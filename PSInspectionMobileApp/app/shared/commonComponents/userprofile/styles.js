import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    profileSection: {
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderRadius: 8,
      backgroundColor: theme.dark ? theme.colors.gray2 : "#81ADB51A"
    },
    avatarContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    circleBackground: {
      position: 'relative',
      alignItems: 'center',
      justifyContent: 'center',
      height: 70,
      width: 70,
      borderRadius: 100,
      backgroundColor: theme.colors.primary,
      // for android
      elevation: 4,
      // for ios
      shadowColor: theme?.colors?.shadow,
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.1,
      shadowRadius: 12,
    },
    // Might need to avatar background color transparent
    avatar: {
      backgroundColor: 'transparent',
      padding: 0,
    },
    avatarLabelStyle: {
      ...theme.fonts.centuryGothicBoldExtraLarge,
    },
    cameraIconContainer: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
      bottom: 6,
      right: 0,
      borderWidth: 1,
      borderStyle: 'solid',
      borderColor: theme?.colors?.surface,
      borderRadius: 20,
      backgroundColor: theme?.colors?.shadow,
      height: 24,
      width: 24,
    },
    userInfo: {
      marginLeft: 16,
      flex:1
    },
    userEmail: {
      marginTop: 4,
    },
  });
};

export default createComponentStyles;
