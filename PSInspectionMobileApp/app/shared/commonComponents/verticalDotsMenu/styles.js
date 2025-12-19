import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    verticalButtonStyle: {
      backgroundColor: 'transparent',
    },
    menuContentStyle: {
      backgroundColor: theme.colors.surface,
      borderRadius: 8,
      paddingVertical: 0,
    },
    menuItemStyle: {
      paddingHorizontal: 5,
      height: 40,
    },
    menuItemTitleStyle: {
      ...theme.fonts.ttCommonsProRegularMedium,
    },
    redTitleColor: {
      color: theme?.colors?.gray14,
    },
    tealTextColor: {
      color: theme?.colors?.tealColorText,
    },
  });
};

export default createComponentStyles;
