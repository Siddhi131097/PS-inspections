import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    photoSelectionContainer: {
      padding: 20,
      borderRadius: 10,
      // shadowColor: `rgba(${theme?.colors?.shadow}, 0.1)`,
      // shadowOffset: {width: 0, height: 0},
      // shadowOpacity: 1,
      // shadowRadius: 4,
      // Shadow for Android
      elevation: 2,
      backgroundColor: theme?.colors?.gray7,
    },
    applyMarginBottomWhenGridNotAvailable: {
      marginBottom: 20,
    },
    helperTextMarginTop: {
      marginTop: -20,
    },
    uploadOptions: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 10,
      gap: 20,
    },
    uploadButtonContent: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    uploadButton: {
      borderWidth: 1,
      borderColor: theme?.colors?.gray8,
      borderStyle: 'dashed',
      borderRadius: 8,
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      height: 90,
    },
    infoText: {
      marginTop: 6,
    },
  });
};

export default createComponentStyles;
