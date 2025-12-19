import {StyleSheet} from 'react-native';

const createStyles = theme => {
  const styles = StyleSheet.create({
    backgroundWhite: {
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
    },
    addSectionMain: {
      backgroundColor: theme.colors.whiteColor,
      padding: 20,
      marginBottom: 5,
    },
    flex1: {
      flex: 1,
    },
    flexMain: {
      flexDirection: 'row',
      gap: 10,
      alignItems: 'center',
    },
    rightButton: {
      color: theme.colors.primary,
      ...theme.fonts.ttCommonsProSemiBoldNormal,
    },
    noDataMain: {
      backgroundColor: theme.colors.whiteColor,
      alignItems: 'center',
      gap: 10,
      padding: 20,
      borderRadius: 5,
      margin: 20,
    },
    noDataText: {
      ...theme.fonts.ttCommonsProSemiBoldLarge,
    },
    noDataButton: {
      ...theme.fonts.ttCommonsProSemiNormal,
    },
    modalMain: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.lightBlack,
    },
    modalInner: {
      width: '80%',
      backgroundColor: theme.colors.whiteColor,
      borderRadius: 10,
      padding: 20,
    },
    modalText: {
      fontSize: 18,
      marginBottom: 10,
      ...theme.fonts.ttCommonsProSemiBoldLarge,
    },
    modalInput: {
      marginBottom: 20,
      backgroundColor: theme.colors.whiteColor,
    },
    modalCancel: {
      marginTop: 10,
    },
    doneButton: {
      borderRadius: 5,
    },
    modalLabelText: {
      ...theme.fonts.ttCommonsProSemiNormal,
    },
    siteItem: {
      padding: 15,
      marginVertical: 5,
      backgroundColor: theme?.colors?.surface,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme?.colors?.gray12,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    currentSelectedStyle: {
      backgroundColor: theme.colors.lightPrimary,
      padding: 5,
      paddingVertical: 2,
      borderRadius: 3,
      color: theme?.colors?.darkerGreen,
      fontWeight: 500,
      fontSize: 10,
    },
    siteNameStyle: {
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      ...theme.fonts.ttCommonsProRegularMedium,
    },
    siteSubtitle: {
      color: theme.colors.gray,
      ...theme.fonts.ttCommonsProRegularMedium,
    },
    doneBtnWrapper: {
      backgroundColor: theme.colors.whiteColor,
      padding: 20,
    },
    savedAddressStyle: {
      padding: 20,
      paddingBottom: 0,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      ...theme.fonts.ttCommonsProSemiBoldNormal,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      paddingVertical: 15,
      marginHorizontal: 20,
      borderBottomWidth: 1,
      borderRadius: 8,
      borderColor: theme.colors.gray,
    },
    leftSection: {
      flex: 1,
      paddingRight: 10,
    },
    rightSection: {
      justifyContent: 'center',
      alignItems: 'center',
      padding: 10,
    },
    dotsContainer: {
      alignSelf: 'flex-start',
      marginTop: -8,
      marginRight: -8,
    },
    backgroundDark: {
      backgroundColor: theme.dark && theme.colors.gray2,
    },
  });
  return styles;
};

export default createStyles;
