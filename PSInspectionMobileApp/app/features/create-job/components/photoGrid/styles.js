import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginVertical: 20,
      gap: 20,
    },
    photoItem: {
      height: 80,
      width: 80,
      borderRadius: 8,
      overflow: 'hidden',
      position: 'relative',
    },
    removeButton: {
      position: 'absolute',
      top: 0,
      right: 0,
      backgroundColor: theme.colors.surface,
      height: 16,
      width: 16,
      borderRadius: 100,
    },
  });
};

export default createComponentStyles;
