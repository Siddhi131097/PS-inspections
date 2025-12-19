import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    flex1: {
      flex: 1,
    },
    container: {
      // flex: 1,
      padding: 16,
      paddingTop: 0,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
    },
    title: {
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      fontWeight: '600',
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
    },
    accordion: {
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.gray1,
    },
    answer: {
      borderRadius: 4,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.gray1,
    },
  });
};

export default createComponentStyles;
