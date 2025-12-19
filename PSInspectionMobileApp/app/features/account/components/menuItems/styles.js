import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    menuContainer: {
      // marginTop: 60,
      marginTop: 16,
    },
    listItemContentStyle: {
      marginVertical: 0,
    },
    listItem: {
      paddingVertical: 15,
      paddingRight: 10,
    },
    divider: {
      height: 1,
      color: theme?.colors?.gray3,
    },
    iconStyle: {
      height: 25,
      width: 25,
    },
  });
};

export default createComponentStyles;
