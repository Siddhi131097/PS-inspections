import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    locationItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 20,
      gap: 12,
    },
    markerContainer: {
      alignItems: 'center',
    },
    locationTextContainer: {
      flex: 1,
      gap: 4,
    },
    subTitleStyle: {
      color: theme?.colors?.gray1,
    },
  });
};

export default createComponentStyles;
