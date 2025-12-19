import {StyleSheet} from 'react-native';

export const mainStyle = theme => {
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
    },
    mapWrapper: {
      flex: 1,
    },
    segmentedControlContainer: {
      flexDirection: 'row',
      alignItems: 'stretch',
      justifyContent: 'flex-start',
      paddingVertical: 0,
      backgroundColor: theme.dark ? theme.colors.blackColor : '#F3F4F6',
      paddingHorizontal: 15,
    },
    tabButton: {
      flex: 1,
      alignItems: 'stretch',
      borderBottomWidth: 2,
      paddingVertical: 8,
    },
    tabButtonActive: {
      borderBottomColor: theme.colors.primary,
    },
    tabButtonInactive: {
      borderBottomColor: theme.dark ? theme.colors.gray2 : 'transparent',
    },
    tabContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 5,
    },
    tabText: {
      marginLeft: 6,
      textTransform: 'capitalize',
      ...theme.fonts.ttCommonsProSemiBoldMedium,
    },
    tabTextActive: {
      color: theme.colors.primary,
    },
    tabTextInactive: {
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    dataCountsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 8,
      position:'absolute',
      bottom: 0,
      left: 0,
      zIndex: 9999999,
      width: '100%'
    },
    dataCountText: {
      ...theme.fonts.ttCommonsProLightSmall,
      color: theme.colors.whiteColor,
      fontWeight:'bold'
    },
    listControlsContainer: {
      paddingHorizontal: 20,
      paddingTop: 5,
      paddingBottom: 8,
    },
    searchContainer: {
      marginBottom: 20,
      marginTop: 10,
    },
    searchInput: {
      height: 35,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      padding: 0,
      fontSize: 13,
      ...theme.fonts.ttCommonsProMediumSmall,
    },
    inputSearchText: {
       fontSize: 12,
      ...theme.fonts.ttCommonsProMediumSmall,
    },
    listHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    listTitle: {
      ...theme.fonts.ttCommonsProSemiBoldLarge,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    flatListContent: {
      paddingHorizontal: 12,
      paddingBottom: 12,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
    },
    emptyListContainer: {
      flex: 1,
      borderColor: theme.colors.gray2,
      borderWidth: 1,
      padding: 20,
      margin: 5,
      borderRadius: 10,
    },
    emptyListText: {
      ...theme.fonts.ttCommonsProSemiBoldLarge,
      fontSize: 15,
    },
  });
  return styles;
};
