import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    loadingContainer: {
      position: 'relative',
      overflow: 'hidden',
      height: 50,
      borderRadius: 8,
    },
    loadingView: {
      backgroundColor: theme?.colors?.gray2,
      height: '100%',
      borderRadius: 8,
    },
    shimmerOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: theme?.colors?.gray9,
      width: '100%',
      height: '100%',
    },
  });
};

export default createComponentStyles;
