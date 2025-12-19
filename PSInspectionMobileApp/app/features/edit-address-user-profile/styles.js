import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      position: 'relative',
    },
    backButton: {
      position: 'absolute',
      left: 10,
      zIndex: 2000,
      backgroundColor: theme?.colors?.blackColor,
    },
    iosSpacing: {
      top: 60,
    },
    androidSpacing: {
      top: 20,
      left: 20,
    },
    flexBox: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
};

export default createComponentStyles;
