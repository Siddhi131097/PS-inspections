import {StyleSheet} from 'react-native';

const createComponentStyles = theme =>
  StyleSheet.create({
    flex1: {
      flex: 1,
    },
    addressHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    secondLineAddress: {
      color:theme.dark ? theme.colors.whiteColor : theme?.colors?.gray1,
    },
    firstLineAddress:{
      color:theme.dark ? theme.colors.whiteColor : theme?.colors?.blackColor,
    },
    changeButton: {
      borderColor: theme.colors.secondary,
      borderRadius: 6,
      alignSelf: 'flex-start',
    },
    changeButtonLabelStyle: {
      color: theme.colors.secondary,
      ...theme.fonts.ttCommonsProSemiBoldNormal,
    },
    dividerContainer: {
      marginVertical: 15,
    },
    dividerColor: {
      backgroundColor: theme?.colors?.gray2,
    },
    confirmAddressButton: {
      borderRadius: 8,
      backgroundColor: theme?.colors?.primary,
    },
    confirmAddressButtonLabelStyle: {
      ...theme.fonts.ttCommonsProSemiBoldMedium,
      paddingVertical: 14,
      marginVertical: 0,
      marginHorizontal: 0,
    },
    enterYourAddress: {
      marginBottom: 16,
    },
  });

export default createComponentStyles;
