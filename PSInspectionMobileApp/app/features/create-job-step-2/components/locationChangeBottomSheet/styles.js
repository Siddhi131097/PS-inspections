import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    flex1: {
      flex: 1,
    },
    gray1: {
      color: theme?.colors?.gray1,
    },
    searchLocationContainer: {
      paddingHorizontal: 20,
    },
    searchInputStyle: {
      backgroundColor: theme.colors.surface,
      height: 40,
    },
    searchInputOutlineStyle: {
      borderRadius: 8,
      borderColor: theme?.colors?.gray2,
      borderWidth: 1,
    },
    searchInputContentStyle: {
      paddingVertical: 8,
      paddingHorizontal: 10,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    currentLocationButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      gap: 12,
    },
    currentLocationText: {
      color:theme.dark ? theme.colors.whiteColor : theme.colors.secondary,
      ...theme.fonts.ttCommonsProMediumLarge,
    },
    divider: {
      height: 3,
      backgroundColor: theme?.colors?.gray10,
    },
    flatListContentStyle: {
      paddingHorizontal: 20,
      flexGrow: 1,
    },
    noLocationsFound: {
      alignItems: 'center',
      height: 100,
      justifyContent: 'center',
    },
    centerElement: {
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
};

export default createComponentStyles;
