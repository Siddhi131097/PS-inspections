import {StyleSheet} from 'react-native';

const createComponentStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    backButton: {
      position: 'absolute',
      top: 20,
      left: 20,
      backgroundColor: theme?.colors?.blackColor,
    },
    iosSpacing:{
      top: 60
    },
    androidSpacing: {
      top: 30,
      left: 30
    }
  });

export default createComponentStyles;
