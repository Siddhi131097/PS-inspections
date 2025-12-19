import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      padding: 10,
      backgroundColor: theme.dark && theme.colors.blackColor,
      borderWidth: theme.dark ? 1 : 0,
      borderTopColor: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    input: {
      flex: 1,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
    },
    inputOutLineStyle: {
      border: 50,
      borderRadius: 50,
      borderWidth: 1,
      borderStyle: 'solid',
      borderColor: theme?.colors?.gray1,
    },
    sendButton: {
      backgroundColor: theme?.colors?.primary,
      borderRadius: 100,
      margin: 0,
    },
  });
};

export default createComponentStyles;
