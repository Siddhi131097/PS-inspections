import {StyleSheet} from 'react-native';

const createStyles = theme => {
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      backgroundColor: theme.colors.whiteColor,
      paddingHorizontal: 16,
    },
    title: {
      fontSize: 20,
      fontWeight: 'bold',
      textAlign: 'center',
      marginBottom: 10,
    },
    permissionError: {
      fontSize: 18,
      paddingLeft: 10,
      fontFamily: theme.fontFamily.tTCommonsProTrialMedium,
    },
    permissionContainer: {margin: 20},
    resetButton: {
      position: 'absolute',
      bottom: 30,
      left: '50%',
      transform: [{translateX: -100}],
      backgroundColor: theme.color.secondary,
      paddingVertical: 10,
      paddingHorizontal: 20,
      borderRadius: 20,
    },
    resetButtonText: {
      fontFamily: theme.fontFamily.tTCommonsProTrialBold,
      color: 'white',
      textAlign: 'center',
    },
    tapToGrant: {
      fontFamily: theme.fontFamily.tTCommonsProTrialBold,
      fontSize: 16,
    },
  });
  return styles;
};

export default createStyles;
