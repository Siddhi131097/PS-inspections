import {StyleSheet} from 'react-native';

const createStyles = theme => {
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      padding: 20,
      paddingTop: 12,
      backgroundColor: theme.colors.whiteColor,
    },
    innerContainer: {
      marginHorizontal: 10,
      flexGrow: 1,
    },
    title: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 32,
      marginBottom: 10,
      lineHeight: 40,
    },
    input: {
      marginBottom: 5,
      backgroundColor: theme.colors.whiteColor,
    },
    button: {
      marginTop: 20,
      borderRadius: 8,
      color: theme.colors.whiteColor,
      backgroundColor: theme.colors.primary,
    },
    buttonText: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 18,
      color: theme.colors.whiteColor,
      lineHeight: 30,
    },
    footerText: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      marginTop: 19,
      textAlign: 'center',
      fontSize: 12,
      color: theme.colors.tealColorText,
    },
    inputField: {
      flex: 6,
    },
    registerText: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      marginTop: 15,
      textAlign: 'center',
      fontSize: 20,
      lineHeight: 23,
    },
    activityIndicator: {height: 15, paddingLeft: 10, color: theme.colors.gray6},
    toggleContainer: {
      flexDirection: 'row',
      borderRadius: 20,
      position: 'relative',
      zIndex: 1,
    },
    toggleButton: {
      flex: 1,
      paddingVertical: 17,
      alignItems: 'center',
      borderRadius: 20,
    },
    activeToggle: {
      backgroundColor: theme.colors.primary,
      borderRadius: 20,
    },
    activeText: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      color: theme.colors.whiteColor,
      fontSize: 18,
      lineHeight: 22.5,
    },
    inactiveText: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      color: theme.colors.gray,
      fontSize: 18,
      lineHeight: 22.5,
    },
    shadowContainer: {
      position: 'relative',
      flexDirection: 'column',
      marginBottom: 20,
      marginLeft: 10,
    },
    shadowBoxStyle: {
      shadowOffset: {width: 1, height: 1},
      shadowOpacity: 0.7,
      shadowColor: 'rgba(0, 0, 0, 0.25)',
      shadowRadius: 2,
      borderRadius: 20,
      backgroundColor: theme.colors.gray6,
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    },
    errorText: {
      color: theme.colors.error,
    },
    marginLeft: {marginLeft: 10},
    radioButtonLabel: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
    },
    radioButtonContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    optionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
    },
    label: {
      fontSize: 16,
    },
    buttonLabel: {
      ...theme.fonts.ttCommonsProSemiNormal,
      color: theme.colors.secondary,
      fontSize: 12,
    },
    buttonMain: {
      borderColor: theme.colors.secondary,
      borderRadius: 8,
    },
  });
  return styles;
};

export default createStyles;
