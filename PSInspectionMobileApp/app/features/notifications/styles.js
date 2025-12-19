import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    flex1: {
      flex: 1,
    },
    mainContainer: {
      flex: 1,
      backgroundColor: theme.colors.surface,
      paddingBottom: 20,
    },
    scrollView: {
      flex: 1,
      paddingHorizontal: 20,
    },
    listStyle: {
      marginHorizontal: 20,
    },
    mainIconWrap: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconText: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      ...theme.fonts.headlineSmall,
      fontWeight: 700,
    },
  });
};

export default createComponentStyles;
