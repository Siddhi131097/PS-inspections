import {StyleSheet} from 'react-native';

const createStyles = theme => {
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 0,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
    },
    shadowBoxStyle: {
      shadowOffset: {width: 1, height: 1},
      shadowOpacity: 0.7,
      shadowColor: 'rgba(0, 0, 0, 0.25)',
      shadowRadius: 2,
      borderRadius: 20,
      backgroundColor: theme.dark ? theme.colors.gray2 : theme.colors.gray6,
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    },
    shadowContainer: {
      position: 'relative',
      flexDirection: 'column',
      marginVertical: 20,
    },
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
      color: theme.colors.whiteColor,
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 18,
      lineHeight: 22.5,
    },
    inactiveText: {
      color: theme.colors.gray,
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 18,
      lineHeight: 22.5,
    },
    header: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 36,
      marginBottom: 20,
      marginLeft: 2,
      lineHeight: 40,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    input: {
      marginBottom: 10,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
    },
    errorText: {
      color: theme.colors.error,
      marginBottom: 10,
    },
    forgotText: {
      textAlign: 'right',
      marginBottom: 20,
      fontSize: 16,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      ...theme.fonts.ttCommonsProMediumLarge,
    },
    loginButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: 8,
    },
    buttonText: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      color: theme.colors.whiteColor,
      lineHeight: 22,
    },
    registerText: {
      marginTop: 20,
      textAlign: 'center',
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 18,
      lineHeight: 20,
    },
    helpText: {
      ...theme.fonts.ttCommonsProSemiBoldMedium,
      marginTop: 25,
      textAlign: 'center',
      color: theme.colors.tealColorText,
      fontSize: 12,
      lineHeight: 15,
    },
    scrollViewStyle: {
      flexGrow: 1,
      marginTop: 12,
    },
    flex1: {
      flex: 1,
    },
    flexContainer: {
      flex: 1,
      marginLeft: 3,
    },
    mainContainer: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    innerContainer: {
      backgroundColor: theme.colors.whiteColor,
      borderRadius: 10,
      padding: 20,
      width: '80%',
      alignItems: 'center',
    },
    modalText: {
      ...theme.fonts.ttCommonsProMediumExtraLarge,
      fontWeight: 'bold',
      marginBottom: 10,
    },
    subContent: {
      textAlign: 'center',
      marginBottom: 20,
      ...theme.fonts.ttCommonsProLightNormal,
    },
    closeBtn: {
      width: '60%',
      backgroundColor: theme.colors.secondary,
      ...theme.fonts.ttCommonsProMediumLarge,
    },
    socialMain: {marginBottom: 30},
  });
  return styles;
};

export default createStyles;
