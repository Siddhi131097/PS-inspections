import {Platform, StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingVertical: 12,
      paddingHorizontal: 20,
    },
    content: {
      flex: 1,
      marginLeft: 12,
      gap: 6,
    },
    nameTimeContainer: {
      flexDirection: 'row',
    },
    name: {
      lineHeight: 24,
      color: theme.dark ?  theme.colors.whiteColor:  theme?.colors?.onSurface,
      flex: 1,
    },
    messageRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    message: {
      color: theme?.colors?.grey5,
      flex: 1,
      fontWeight: 400,
      lineHeight: 18,
      fontSize: 14,
      paddingBottom: 2,
    },
    right: {
      alignItems: 'flex-end',
      marginLeft: 8,
      gap: 16,
    },
    time: {
      fontSize: 12,
      lineHeight: 12,
      marginTop:7,
      color: theme?.colors?.gray1,
      ...Platform.select({
        ios: {
          fontFamily: theme?.fonts?.ios?.regular?.fontFamily,
        },
        android: {
          fontFamily: theme?.fonts?.android?.regular?.fontFamily,
        },
      }),
    },
    badge: {
      backgroundColor: theme?.colors?.primary,
      height: 20,
      width: 20,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badgeText: {
      ...theme?.fonts?.ttCommonsProRegularSmall,
      color: theme?.colors?.surface,
    },
    iconStyle: {
      marginRight: 4,
    },
  });
};

export default createComponentStyles;
