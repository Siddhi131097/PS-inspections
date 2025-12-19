import {StyleSheet} from 'react-native';

const mainStyle = theme => {
  const styles = StyleSheet.create({
    container: {
      backgroundColor: theme.colors.gray6,
      flex: 1,
      justifyContent: 'space-between',
    },
    innerMain: {
      flex: 1,
      padding: 20,
    },
    formCard: {
      borderRadius: 12,
      elevation: 0,
      marginBottom: 24,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      borderWidth:1,
      borderColor: theme.dark ? theme.colors.whiteColor : theme.colors.whiteColor
    },
    input: {
      marginBottom: 16,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
    },
    button: {
      backgroundColor: theme.colors.primary,
      borderRadius: 10,
    },
    infoCard: {
      backgroundColor: theme.colors.primary,
      borderRadius: 16,
      paddingVertical: 8,
      elevation: 0,
    },
    cardTitle: {
      color: theme.colors.whiteColor,
      fontSize: 26,
      fontWeight: 'bold',
    },
    cardSubtitle: {
      color: theme.colors.whiteColor,
      fontSize: 15,
      marginTop: 2,
      marginBottom: 6,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginTop: 8,
    },
    iconLabel: {
      color: theme.colors.whiteColor,
      fontSize: 18,
      marginRight: 2,
    },
    contactText: {
      color: theme.colors.whiteColor,
      fontWeight: 'bold',
      fontSize: 16,
      marginRight: 12,
    },
    cardValue: {
      color: theme.colors.whiteColor,
      fontSize: 16,
      marginLeft: 8,
    },
    btnWrap: {
      paddingHorizontal: 20,
      paddingVertical: 10,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      width: '100%',
    },
  });
  return styles;
};
export default mainStyle;
