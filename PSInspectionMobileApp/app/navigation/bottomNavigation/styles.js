import {StyleSheet} from 'react-native';
import {isIOS} from '../../shared/constant';

const createStyles = theme => {
  const styles = StyleSheet.create({
    label: {
      fontSize: theme.fontSize.extraSmall,
      letterSpacing: 0.04,
      marginBottom: (!isIOS && 10) || 4,
      textTransform: 'capitalize',
      fontFamily: theme.fontFamily.tTCommonsProTrialMedium,
    },
    tabBarStyle: {
      paddingVertical: 5,
      backgroundColor: theme.color.white,
    },
    tabImage: {
      width: 24,
      height: 24,
      resizeMode: 'contain',
    },
  });
  return styles;
};

export default createStyles;
