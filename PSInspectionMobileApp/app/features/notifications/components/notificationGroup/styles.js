import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    titleContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      gap: 10,
    },
    titleTextStyle: {
      color: theme.dark ? theme.colors.whiteColor : theme.colors.gray1,
    },
    dividerStyle: {
      flex: 1,
      height: 1,
      backgroundColor: theme?.colors?.gray1,
    },
    notificationContainer: {
      flexDirection: 'column',
      gap: 14,
    },
  });
};

export default createComponentStyles;
