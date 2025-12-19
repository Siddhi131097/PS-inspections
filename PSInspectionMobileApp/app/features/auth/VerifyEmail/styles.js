import {StyleSheet} from 'react-native';

const createStyles = theme => {
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      paddingTop: 40,
      paddingBottom: 20,
      paddingHorizontal: 10,
      backgroundColor: theme.colors.whiteColor,
    },
    innerContainer: {
      marginHorizontal: 10,
      marginTop: 10,
      flex: 1,
    },
    flex: {
      flex: 1,
    },
    title: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 22,
      marginBottom: 10,
      lineHeight: 24,
    },
    description: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 16,
      lineHeight: 18,
      color: '#555',
      marginBottom: 10,
    },
    emails: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 16,
      lineHeight: 18,
      color: '#333',
      marginBottom: 10,
    },
    button: {
      marginTop: 5,
      borderRadius: 8,
      backgroundColor: theme.colors.primary,
    },
    buttonText: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      fontSize: 18,
      color: theme.colors.whiteColor,
      lineHeight: 20,
    },
    registerText: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      marginTop: 15,
      textAlign: 'center',
      fontSize: 18,
      lineHeight: 20,
    },
    boldText: {
      fontWeight: 700,
    },
  });
  return styles;
};

export default createStyles;
