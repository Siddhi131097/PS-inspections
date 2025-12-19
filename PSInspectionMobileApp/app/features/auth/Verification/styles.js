import {StyleSheet} from 'react-native';
import {getAdjustedStyles} from '../../../shared/utils/helper/function';

const createStyles = theme => {
  const styles = StyleSheet.create({
    header: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 36,
      marginBottom: 15,
      lineHeight: 38,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    subHeader: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 17,
      marginBottom: 28,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      lineHeight: 20,
    },
    otpContainer: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 10,
    },
    otpInput: {
      width: 42,
      height: 42,
      fontSize: 20,
      borderRadius: 8,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
    },
    helpText: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      marginTop: 20,
      color: theme.colors.tealColorText,
      fontSize: 12,
      lineHeight: 14,
      textAlign: 'center',
    },
    innerContainer: {
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      marginHorizontal: 20,
      flexGrow: 1,
    },
    container: {
      flex: 1,
      padding: 20,
      paddingHorizontal: 10,
      justifyContent: 'center',
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
    },
    inputField: {
      flex: 6,
    },
    timerText: {
      color: theme.colors.gray,
      marginBottom: 20,
      fontSize: 14,
    },
    resendText: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      color: theme.colors.primary,
      marginBottom: 20,
      fontSize: 14,
      lineHeight: 16,
    },
    verifyButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: 12,
    },
    disabled: {
      backgroundColor: theme.colors.gray,
      borderRadius: 12,
    },
    buttonText: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 18,
      lineHeight: 20,
      color: theme.colors.whiteColor,
    },
  });
  return styles;
};

export default createStyles;
