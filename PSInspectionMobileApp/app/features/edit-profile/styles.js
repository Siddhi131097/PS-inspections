import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    flex1: {
      flex: 1,
    },
    mainWrapper: {
      flex: 1,
      backgroundColor: theme.colors.surface,
    },
    container: {
      flex: 1,
      paddingHorizontal: 20,
      marginTop: 30,
    },
  });
};

export default createComponentStyles;
