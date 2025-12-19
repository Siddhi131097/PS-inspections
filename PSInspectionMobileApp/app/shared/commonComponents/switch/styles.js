import {StyleSheet} from 'react-native';

const WIDTH = 50;
const HEIGHT = 30;

const createComponentStyles = theme => {
  return StyleSheet.create({
    pressable: {
      borderRadius: 100,
      width: WIDTH,
      height: HEIGHT,
    },
    opacityHalf: {
      opacity: 0.5,
    },
    opacityFull: {
      opacity: 1,
    },
    backgroundContainer: {
      flex: 1,
      borderRadius: 100,
      justifyContent: 'center',
    },
    thumbContainer: {
      borderRadius: 100,
      shadowColor: theme?.colors?.blackColor,
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.2,
      shadowRadius: 1,
      elevation: 2,
    },
  });
};

export default createComponentStyles;
