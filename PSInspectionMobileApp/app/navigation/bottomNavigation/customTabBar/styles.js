import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    tabBarContainer: {
      flexDirection: 'row',
      shadowColor: '#00000040',
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.25,
      shadowRadius: 10,
      elevation: 10,
    },
    tabButton: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
      paddingVertical: 8,
    },
    tabText: {
      fontFamily: 'Poppins',
      fontSize: 12,
      lineHeight: 18,
      marginTop: 2,
    },
    activeIndicator: {
      position: 'absolute',
      top: 0,
      height: 2,
    },
  });
};

export default createComponentStyles;
