import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    profileContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginLeft: 12,
    },
    userNameStyle: {
      includeFontPadding: false,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    statusTextStyle: {
      color: theme?.colors?.grey5,
      includeFontPadding: false,
      lineHeight: 14,
      marginTop: 2,
    },
  });
};

export default createComponentStyles;
