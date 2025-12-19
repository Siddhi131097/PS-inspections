import {StyleSheet} from 'react-native';

const createStyles = theme => {
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      padding: 0,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
    },
    header: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 22,
      lineHeight: 30,
      marginBottom: 7,
      marginLeft: 3,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    subHeader: {
      ...theme.fonts.ttCommonsProSemiNormal,
      marginBottom: 20,
      paddingLeft: 3,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    label: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 12,
      marginBottom: 5,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    input: {
      marginBottom: 10,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      marginLeft: 3,
    },
    errorText: {
      color: theme.colors.error,
      marginBottom: 10,
    },
    button: {
      marginTop: 20,
      borderRadius: 8,
      backgroundColor: theme.colors.primary,
    },
    buttonText: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 16,
      lineHeight: 20,
    },
    flex: {flex: 1},
    mainContainer: {margin: 20, marginTop: 10},
    mt20: {
      marginTop: 20,
    },
  });
  return styles;
};

export default createStyles;
