import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 20,
    },
    logoContainer: {
      marginBottom: 24,
    },
    title: {
      lineHeight: 30,
      marginBottom: 8,
    },
    subTitle: {
      textAlign: 'center',
      lineHeight: 22,
      maxWidth: 330,
    },
  });
};

export default createComponentStyles;
