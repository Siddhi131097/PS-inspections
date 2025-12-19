import {StyleSheet} from 'react-native';

export const mainStyle = theme => {
  const styles = StyleSheet.create({
    floatingCalendar: {
      position: 'absolute',
      right: 15,
      bottom: 15,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.whiteColor,
      borderRadius: 12,
      paddingVertical: 8,
      paddingHorizontal: 16,
      elevation: 5,
      shadowColor: theme.colors.blackColor,
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.14,
      shadowRadius: 4,
      borderWidth: 1, 
      borderColor: theme.colors.blackColor
    },
    calText: {
      marginLeft: 8,
      color:theme.colors.blackColor,
      fontSize: 14,
      ...theme.fonts.ttCommonsProSemiBoldNormal
    },
    sheetJobCard: {
      backgroundColor: theme.colors.whiteColor,
      borderRadius: 12,
      padding: 16,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: '#ececec',
      shadowColor: '#111',
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.07,
      shadowRadius: 2,
    },
    firstJobCard: {
      borderColor: '#23B26D',
      borderWidth: 2,
    },
    jobTitle: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      color: '#222',
      marginBottom: 2,
    },
    listHeader: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      marginLeft: 2,
      paddingHorizontal: 20,
      color: '#1a1a1a',
      marginBottom: 0,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    containStyle: {
      paddingBottom: 24,
      paddingTop: 8,
      paddingHorizontal: 20
    },
    flexBox: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 6
    },
    flex1: {
      flex: 1
    },
    myLocation: {
      position: 'absolute',
      backgroundColor: theme.colors.surface,
      top: 12,
      right: 10,
      height: 40,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.colors.onSurfaceVariant,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
    }
  });

  return styles;
};
