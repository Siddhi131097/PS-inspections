import {Dimensions, Platform, StyleSheet} from 'react-native';

export const mainStyle = theme => {
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.blackColor,
      marginTop: Platform.OS === 'ios' ? 30 : 0,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      paddingTop: 10,
      paddingHorizontal: 10,
      zIndex: 1,
      position: 'absolute',
      top: 0,
      right: 0,
    },
    webview: {
      flex: 1,
      backgroundColor: '#000',
    },
    loaderContainer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#000',
    },
  });
  return styles;
};

