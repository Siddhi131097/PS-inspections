import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    flex1: {
      flex: 1,
    },
    gap10: {
      gap: 10,
    },
    loadingContainer: {
      position: 'relative',
      overflow: 'hidden',
      height: 50,
      borderRadius: 8,
    },
    loadingPrimaryView: {
      backgroundColor: theme?.colors?.gray2,
      height: 16,
      width: '70%',
      borderRadius: 5,
    },

    loadingSecondaryView: {
      backgroundColor: theme?.colors?.gray9,
      height: 14,
      width: '50%',
      borderRadius: 5,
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
