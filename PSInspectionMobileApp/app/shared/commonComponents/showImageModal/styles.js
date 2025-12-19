import {StyleSheet} from 'react-native';

const createStyles = theme => {
  const styles = StyleSheet.create({
    modalContainer: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.9)',
      justifyContent: 'center',
      alignItems: 'center',
      width: '100%',
      height: '100%',
      position: 'relative',
    },
    closeButton: {
      position: 'absolute',
      top: 60,
      right: 20,
      padding: 2,
      paddingHorizontal: 8,
      borderWidth: 1,
      borderColor: theme?.colors?.surface,
      borderRadius: 18,
    },
    closeText: {
      fontSize: 18,
      color: theme?.colors?.surface,
    },
    fullscreenImage: {
      width: '90%',
      height: '40%',
    },
  });
  return styles;
};

export default createStyles;
