import {Platform, StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    buttonContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingRight: 5,
      paddingVertical: 2,
      paddingHorizontal: 20,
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
      backgroundColor: theme.colors.surface,
    },
    imageStyle: {
      width: 180,
      height: 32,
      objectFit: 'cover',
      left: 10
    },
    iconRow: {
      flexDirection: 'row',
      paddingHorizontal: 10,
    },
    filterContainer: {
      width: 185,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      position: 'absolute',
      top: 50,
      right: 40,
      zIndex: 2,
      borderRadius: 8,
      padding: 10,
      borderColor: theme.colors.gray2,
      borderWidth: 1,
    },
    filterOverlay: {
      ...StyleSheet.absoluteFillObject,
      zIndex: 5,
    },
    backdrop: {
      ...StyleSheet.absoluteFillObject,
    },
    applyButton: {
      borderRadius: 8,
      marginTop: 10,
    },
    clearButton: {
      borderRadius: 8,
      marginTop: 10,
    },
    spacing: {
      padding: 0,
      margin: 0,
    },
  });
};

export default createComponentStyles;
