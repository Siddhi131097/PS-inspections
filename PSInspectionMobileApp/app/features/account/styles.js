import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  // const {height} = Dimensions.get('window');

  return StyleSheet.create({
    flex1: {
      flex: 1,
    },
    commonContainerColor: {
      marginTop: 20,
      paddingHorizontal: 20,
    },
    container: {
      backgroundColor: theme.colors.surface,
    },
    contentContainer: {
      // minHeight: height - 70,
      // paddingBottom: 40,
    },
    version: {
      // marginTop: 'auto',
      marginTop: 16,
      textAlign: 'center',
      marginBottom: 20,
      color: theme?.colors?.gray1,
    },
  });
};

export default createComponentStyles;
