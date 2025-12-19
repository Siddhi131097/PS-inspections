import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    formContainer: {
      marginVertical: 30,
    },
    flexSpaceBetween: {
      flex: 1,
      justifyContent: 'space-between',
    },
    inputWrapper: {
      marginBottom: 16,
    },
    input: {
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.surface,
    },
    updateButton: {
      marginTop: 8,
      marginBottom: 30,
      borderRadius: 8,
    },
    updateButtonLabel: {
      ...theme.fonts.ttCommonsProBoldNormal,
      marginVertical: 0,
      marginHorizontal: 0,
      paddingVertical: 13.5,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.whiteColor
    },
    bottomSheetMainContainer: {
      flex: 1,
      alignItems: 'center',
    },
    bottomSheetActionButtonsContainer: {
      flexDirection: 'row',
      width: '100%',
      justifyContent: 'space-between',
      gap: 20,
      borderTopEndRadius: 20,
      borderTopStartRadius: 20,
    },
    actionButton: {
      flex: 1,
      borderRadius: 5,
      height: 45,
    },
    buttonContentStyle: {
      height: '100%',
    },
    buttonFontStyle: {
      ...theme.fonts.ttCommonsProMediumLarge,
      paddingVertical: 12,
      marginVertical: 0,
      marginHorizontal: 0,
    },
    outlineButtonBorder: {
      borderColor: theme.colors.primary,
    },
    centerElement: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    marginBottom0: {
      marginBottom: 0,
    },
    btnWrap: {
      width: '100%',
      flex: 1,
      justifyContent: 'flex-end',
    },
    uploadIconWrap: {
      paddingRight: 20,
    },
    btnStyle: {
      borderRadius: 10,
      borderColor: theme.colors.primary,
    },
    btnLabel: {
      ...theme.fonts.ttCommonsProSemiNormal,
      color: theme.colors.secondary,
      fontSize: 12,
    },
    btnMain: {
      borderColor: theme.colors.secondary,
      borderRadius: 8,
    },
    btnWrapper: {
      width: 180,
      paddingBottom: 24,
    },
  });
};

export default createComponentStyles;
