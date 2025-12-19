import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    titleStyle: {
      marginBottom: 25,
    },
    dividerContainer: {
      width: '100%',
      marginVertical: 10,
    },
    dividerStyle: {
      height: 1,
      width: '100%',
      backgroundColor: theme?.colors?.gray3,
    },
    subTextStyle: {
      marginBottom: 25,
      color: theme?.colors?.gray1,
    },
  });
};

export default createComponentStyles;
