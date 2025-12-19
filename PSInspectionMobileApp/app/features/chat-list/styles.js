import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    flex1: {
      flex: 1,
    },
    container: {
      flex: 1,
      backgroundColor: theme?.colors?.surface,
    },
  });
};

export default createComponentStyles;
