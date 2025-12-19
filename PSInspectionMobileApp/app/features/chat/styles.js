import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme?.colors?.grey4,
    },
  });
};

export default createComponentStyles;
