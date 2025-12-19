import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    bottomSheetActionButtonsContainer: {
      flexDirection: 'row',
      width: '100%',
      justifyContent: 'space-between',
      gap: 20,
      borderTopEndRadius: 20,
      borderTopStartRadius: 20,
      paddingBottom: 10,
    },
    bottomSheetMainContainer: {
      flex: 1,
      alignItems: 'center',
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
    iconStyle: {
      height: 25,
      width: 28,
    },
  });
};

export default createComponentStyles;
