import {StyleSheet} from 'react-native';

export const mainStyle = theme => {
  const styles = StyleSheet.create({
    noData: {
      color: theme.colors.gray,
      marginTop: 5,
      marginLeft: 10,
    },
    spacing: {
      gap: 10,
    },
  });
  return styles;
};
