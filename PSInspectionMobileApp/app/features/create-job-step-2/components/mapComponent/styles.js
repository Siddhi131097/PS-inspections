import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    mapContainer: {
      position: 'relative',
      flex: 1,
    },
    map: {
      ...StyleSheet.absoluteFillObject, // Fills the parent container
    },
    backButton: {
      position: 'absolute',
      top: 20,
      left: 20,
      backgroundColor: theme?.colors?.blackColor,
    },
    permissionText: {
      position: 'absolute',
      top: '40%',
      left: 0,
      right: 0,
      textAlign: 'center',
      color: 'black'
    },
  });
};

export default createComponentStyles;
