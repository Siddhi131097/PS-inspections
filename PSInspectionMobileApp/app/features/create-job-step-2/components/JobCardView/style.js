import { StyleSheet } from "react-native";

export const mainStyle = (theme) =>{
    const styles = StyleSheet.create({
      card: {
        backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
        borderRadius: 14,
        borderWidth: 2,
        borderColor: theme.colors.gray3,
        paddingTop: 12,
        paddingLeft: 16,
        paddingRight: 8,
        paddingBottom: 8,
        marginBottom: 11,
        shadowColor: '#111',
        shadowOffset: {width: 0, height: 1},
        shadowOpacity: 0.05,
        shadowRadius: 2,
        borderWidth: theme.dark ? 1 : 1,
        borderColor: theme.dark ? theme.colors.whiteColor : theme.colors.gray,
      },
      selected: {
        borderColor: theme.colors.primary,
      },
      title: {
        ...theme.fonts.ttCommonsProSemiMedium,
        color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      },
      row: {
        flexDirection: 'row',
        alignItems: 'center',
      },
      dueText: {
        marginLeft: 5,
        ...theme.fonts.ttCommonsProMediumSmall,
      },
      bottomRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        minHeight: 30,
      },
      distance: {
        color: '#757575',
        ...theme.fonts.ttCommonsProSemiBoldNormal,
        fontSize: 14,
      },
      assignInspectorText: {
        ...theme.fonts.ttCommonsProMediumLarge,
        fontSize: 15,
      },
      fadeOutText: {
        color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
        opacity: 0.6,
      },
      addressText: {
        ...theme.fonts.ttCommonsProMediumSmall,
        color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
        opacity: 0.8,
        fontSize: 14,
        lineHeight: 18,
      },
    });
    return styles;
  }