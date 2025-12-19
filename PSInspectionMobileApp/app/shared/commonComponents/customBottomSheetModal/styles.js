import {Platform, StyleSheet} from 'react-native';

const createComponentStyle = theme => {
  return StyleSheet.create({
    bottomSheetModal: {
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme?.colors?.gray,
      borderStyle: 'solid',
      flex: 1,
    },
    handleIndicator: {
      width: 100,
      height: 4,
      borderRadius: 4,
      backgroundColor: theme?.colors?.gray1,
      marginBottom: 25,
    },
    bottomSheetView: {
      flex: 1,
    },
    applyPaddingBottomToView: {
      paddingBottom: 35,
    },
    bottomSheetViewHorizontalPadding: {
      paddingHorizontal: 20,
    },
    sheetContainerShadow: Platform.select({
      ios: {
        shadowColor: theme?.colors?.blackColor,
        shadowOffset: {
          width: 0,
          height: 4,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 5,
      },
    }),
  });
};

export default createComponentStyle;
