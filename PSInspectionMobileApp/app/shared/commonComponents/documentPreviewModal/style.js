import {Dimensions, Platform, StyleSheet} from 'react-native';

export const mainStyle = theme => {
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      marginTop: Platform.OS === 'ios' ? 30 : 0,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      paddingTop: 10,
      paddingHorizontal: 10,
    },
    pdf: {
      flex: 1,
      width: Dimensions.get('window').width,
    },
    webview: {
      flex: 1,
    },
    loader: {
      marginTop: 50,
    },
    notSupport: {
      padding: 20,
      textAlign: 'center',
    },
  });
  return styles;
};
