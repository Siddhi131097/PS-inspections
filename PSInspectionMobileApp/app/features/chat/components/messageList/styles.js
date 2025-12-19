import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    messageListContainer: {
      flex: 1,
      backgroundColor: theme.dark ? theme.colors.blackColor : "#81ADB51A"
    },
    messageListContainerStyle: {
      padding: 16,
      gap: 16,
      paddingBottom: 40, // Space for typing
    },
    typingContainer: {
      position: 'absolute',
      bottom: -10,
      left: 16,
      flexDirection: 'row',
      alignItems: 'center',
    },
    typingText: {
      color: theme?.colors?.grey6, // WhatsApp-like gray color
      fontSize: 12,
      fontStyle: 'italic',
    },
  });
};

export default createComponentStyles;
