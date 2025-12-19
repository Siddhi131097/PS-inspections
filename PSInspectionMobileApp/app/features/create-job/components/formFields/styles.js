import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    container: {
      flexDirection: 'column',
      paddingBottom: 30,
      gap: 20,
    },
    inputStyle: {
      backgroundColor: theme.colors.surface,
    },
    multilineInputStyle: {
      minHeight: 100,
      paddingTop: 12,
    },
  });
};

export default createComponentStyles;
