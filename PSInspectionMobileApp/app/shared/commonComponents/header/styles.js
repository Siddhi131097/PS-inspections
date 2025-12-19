import {StyleSheet} from 'react-native';

const createStyles = theme => {
  const styles = StyleSheet.create({
    centerAlign: {
      alignItems: 'center',
    },
    imageStyle: {width: 30, height: 30, marginLeft: 10},
  });
  return styles;
};

export default createStyles;
