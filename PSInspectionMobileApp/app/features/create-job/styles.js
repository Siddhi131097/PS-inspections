import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    scrollContainer: {
      flex: 1,
      padding: 20,
      backgroundColor: theme.colors.surface,
      paddingBottom: 30,
    },
    buttonContainer: {
      paddingHorizontal: 20,
      paddingVertical: 10,
      elevation: 10, // Android shadow
      // shadowColor: `rgba(${theme?.colors?.shadow}, 0.1)`, // ios shadow
      // shadowOffset: {width: 0, height: -3}, // iOS shadow
      // shadowOpacity: 1, // iOS shadow
      // shadowRadius: 10, // iOS shadow
      backgroundColor: theme.colors.surface,
    },
    nextButtonStyle: {
      borderRadius: 8,
    },
    error:{
      color: theme.colors.error,
      fontSize: 12,
      marginTop: 6,
      marginLeft: 3
    },
    nextButtonLabel: {
      ...theme.fonts.ttCommonsProSemiMedium,
    },
  });
};

export default createComponentStyles;
