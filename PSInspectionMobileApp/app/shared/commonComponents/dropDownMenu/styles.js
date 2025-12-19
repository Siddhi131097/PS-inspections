import {StyleSheet} from 'react-native';

const createComponentStyles = theme =>
  StyleSheet.create({
    container: {
      marginVertical: 8,
      width: '100%',
      position: 'relative',
    },
    inputContainer: {
      height: 48,
      borderRadius: 4,
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 8,
      justifyContent: 'center',
      backgroundColor:  theme.dark ? theme.colors.surface : theme?.colors?.whiteColor,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    inputText: {
      fontSize: 16,
      color: theme.dark ? theme.colors.whiteColor : theme?.colors?.onSurface,
      fontFamily: theme?.fonts?.regular?.fontFamily,
    },
    placeholderText: {
      color: theme?.colors?.onSurfaceVariant,
    },
    menuStyle: {
      marginTop: 0, // Align with position
    },
    errorText: {
      color: theme?.colors?.error,
      fontSize: 12,
      marginTop: 4,
      fontFamily: theme?.fonts?.regular?.fontFamily,
    },
  });

export default createComponentStyles;
