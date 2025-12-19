import {StyleSheet} from 'react-native';

const createStyles = theme => {
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      padding: 10,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
    },
    innerContainer: {
      marginHorizontal: 20,
      marginTop: 10,
      flex: 1,
    },
    emailInputContainer: {
      flex: 1,
      marginTop: 20,
    },
    backButton: {
      alignSelf: 'flex-start',
      marginBottom: 10,
    },
    header: {
      ...theme.fonts.ttCommonsProSemiBoldLarge,
      marginBottom: 20,
      marginLeft: 5,
      fontSize: 22,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    subHeader: {
      ...theme.fonts.ttCommonsProMediumLarge,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.lightGray,
      marginBottom: 20,
      marginLeft: 4,
    },
    input: {
      marginBottom: 10,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      marginLeft: 4,
    },
    errorText: {
      color: theme.colors.error,
      marginBottom: 10,
      marginLeft: 5,
    },
    button: {
      marginTop: 5,
      borderRadius: 8,
      backgroundColor: theme.colors.primary,
    },
    buttonText: {
      ...theme.fonts.ttCommonsProMediumLarge,
      textAlign: 'center',
      color: theme.colors.whiteColor,
    },
    registerText: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      marginVertical: 15,
      textAlign: 'center',
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    activityIndicator: {height: 15, paddingLeft: 10, color: theme.colors.lightGray},
  });
  return styles;
};

export default createStyles;
