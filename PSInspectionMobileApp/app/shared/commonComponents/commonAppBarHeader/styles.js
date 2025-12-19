import {Platform, StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    header: {
      elevation: 0,
    },
    appBarContentStyle:
      Platform.OS === 'ios'
        ? {
            alignItems: 'flex-start',
          }
        : {},
    titleStyle: {
      ...theme.fonts.ttCommonsProSemiBoldLarge,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      ...(Platform.OS === 'ios'
        ? {
            textAlign: 'left',
          }
        : {}),
    },
    appBarShadow: {
      ...Platform.select({
        ios: {
          shadowColor: '#00000012',
          shadowOffset: {width: 0, height: 3},
          shadowOpacity: 1,
          shadowRadius: 2,
        },
        android: {
          elevation: 3,
          shadowColor: '#00000012',
        },
      }),
      backgroundColor: theme.dark ? theme.colors.gray4 : theme.colors.surface,
    },
    paddingLeft: {
      paddingLeft: 2,
    },
  });
};

export default createComponentStyles;
