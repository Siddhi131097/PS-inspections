import {StyleSheet} from 'react-native';

const mapStyle = theme => {
  const styles = StyleSheet.create({
    buttonContainer: {
      position: 'absolute',
      bottom: 10,
      // left: 20,
      right: 10,
      borderRadius: 20,
    },
    distanceBox: {
      position: 'absolute',
      top: 10,
      left: 20,
      right: 20,
      padding: 7,
      backgroundColor: 'rgba(255,255,255,0.9)',
      borderRadius: 8,
      alignItems: 'center',
      elevation: 4,
      zIndex: 10,
    },
    distanceText: {
      ...theme.fonts.ttCommonsProMediumLarge,
      color: theme.dark ? theme.colors.blackColor : theme.colors.onSurface,
    },
    btnStyle: {
      borderRadius: 8,
      backgroundColor: theme.colors.secondary,
    },
    btnLabel: {
      ...theme.fonts.ttCommonsProMediumLarge,
    },
    flex1: {
      flex: 1,
    },
    mapWrapper: {
      flex: 1,
    },
    mapFallback: {
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
      borderRadius: 8,
    },
    offlineText: {
      color: theme.colors.error,
      textAlign: 'center',
      marginVertical: 5,
    },
  });
  return styles;
};

export default mapStyle;
