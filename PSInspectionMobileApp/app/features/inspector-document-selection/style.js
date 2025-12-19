import {StyleSheet} from 'react-native';

const licenseStyle = theme => {
  const styles = StyleSheet.create({
    container: {
      marginVertical: 10,
      borderWidth: 1,
      borderColor: theme.dark ? theme.colors.whiteColor : theme.colors.gray2,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      borderRadius: 10,
    },
    main: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 8,
      borderBottomColor: theme.colors.gray3,
      borderBottomWidth: 1,
      paddingLeft: 10,
    },
    subMain: {
      padding: 10,
    },
    title: {
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      ...theme.fonts.ttCommonsProSemiBoldNormal,
    },
    heading: {
      ...theme.fonts.ttCommonsProRegularMedium,
      color: theme.colors.gray1,
    },
    buttonMain: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingRight: 5,
    },
    fileStyle: {
      borderWidth: 1,
      borderColor: theme.colors.gray2,
    },
    marginStyle: {
      marginTop: 10,
    },
    errorStyle: {
      color: theme.colors.error,
      marginTop: 4,
    },
    buttonMainStyle: {
      paddingVertical: 10,
      paddingHorizontal: 20,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
    },
    uploadButton: {
      backgroundColor: theme.colors.secondary,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 5,
      borderRadius: 8,
      padding: 10,
    },
    uploadButtonText: {
      ...theme.fonts.ttCommonsProSemiMedium,
      color: theme.colors.whiteColor,
    },
    mainSection: {
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      borderRadius: 8,
      marginHorizontal: 20,
      marginBottom: 5,
      padding: 20,
      paddingBottom: 10,
      borderWidth: 1,
      borderColor: theme.dark ? theme.colors.whiteColor : theme.colors.gray2,
      marginTop: 10,
    },
    flex1: {
      flex: 1,
    },
    btnStyle: {
      borderRadius: 8,
    },
  });
  return styles;
};

export default licenseStyle;
