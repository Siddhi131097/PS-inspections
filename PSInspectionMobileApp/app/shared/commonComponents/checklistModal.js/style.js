import {StyleSheet} from 'react-native';

const statusStyle = theme => {
  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalBox: {
      backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
      width: 300,
      padding: 20,
      borderRadius: 12,
      elevation: 5,
      maxHeight: '70%'
    },
    title: {
      ...theme.fonts.ttCommonsProSemiMedium,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      marginBottom: 20,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 14,
    },
    icon: {
      marginRight: 7,
    },
    label: {
      ...theme.fonts.ttCommonsProMediumSmall,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      marginLeft: 3,
      flex: 1,
    },
    selectButton: {
      marginTop: 10,
      borderColor: theme.colors.secondary,
      borderRadius: 10,
    },
    selectLabel: {
      color: theme.colors.secondary,
      ...theme.fonts.ttCommonsProMediumLarge,
    },
  });

  return styles;
};

export default statusStyle;
