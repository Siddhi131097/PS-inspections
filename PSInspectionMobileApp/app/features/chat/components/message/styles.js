import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    messageContainer: {
      maxWidth: '80%',
      marginVertical: 3,
    },
    myMessageContainer: {
      alignSelf: 'flex-end',
    },
    otherUserMessageContainer: {
      alignSelf: 'flex-start',
    },
    bubbleWrapper: {
      position: 'relative',
    },
    messageBubble: {
      flexDirection: 'column',
      borderRadius: 10,
      padding: 8,
      maxWidth: '100%',
    },
    myUserBubble: {
      backgroundColor: theme?.colors?.lightGreenBubble,
      borderTopRightRadius: 0,
      // iOS Shadow
      shadowColor: theme?.colors?.blackColor,
      shadowOffset: {width: 0, height: 0},
      shadowOpacity: 0.1, // Equivalent to #0000001A
      shadowRadius: 4,
      // Android Shadow
      elevation: 4,
    },
    otherUserBubble: {
      backgroundColor: 'white',
      borderTopLeftRadius: 0,
      // iOS Shadow
      shadowColor: theme?.colors?.blackColor,
      shadowOffset: {width: 0, height: 0},
      shadowOpacity: 0.1, // Equivalent to #0000001A
      shadowRadius: 4,
      // Android Shadow
      elevation: 4,
    },
    messageTimeContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 3,
      marginTop: 2,
    },
    messageTime: {
      color: theme?.colors?.gray1,
    },
    bubbleTail: {
      position: 'absolute',
      width: 10,
      height: 10,
      bottom: 5,
      transform: [{rotate: '45deg'}],
    },
    myUserTail: {
      backgroundColor: theme?.colors?.lightGreenBubble,
      right: -2,
    },
    otherUserTail: {
      backgroundColor: 'white',
      left: -2,
    },
  });
};

export default createComponentStyles;
