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
      shadowColor: '#00000012', // iOS shadow
      shadowOffset: {width: 0, height: -3}, // iOS shadow
      shadowOpacity: 1, // iOS shadow
      shadowRadius: 10, // iOS shadow
      backgroundColor: theme.colors.surface,
    },
    nextButtonStyle: {
      borderRadius: 8,
    },
    nextButtonLabel: {
      color: theme.dark ? theme.colors.whiteColor : theme.colors.whiteColor,
      ...theme.fonts.ttCommonsProSemiMedium,
    },
  });
};

export default createComponentStyles;
