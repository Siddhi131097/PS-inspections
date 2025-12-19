import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    touchableStyle: {
      borderRadius: 10,
      marginVertical: 4,
      marginHorizontal: 0,
    },
    cardStyle: {
      borderRadius: 10,
      elevation: 0,
    },
    readItem: {
      backgroundColor: theme?.colors?.surface,
    },
    unreadItem: {
      backgroundColor: theme?.colors?.gray7,
    },
    contentContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      padding: 10,
    },
    notificationContainer: {
      flex: 1,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    textContainer: {
      flex: 1,
      paddingRight: 8,
    },
    dotsContainer: {
      alignSelf: 'flex-start',
      marginTop: -8,
      marginRight: -8,
    },
    titleStyle: {
      marginBottom: 4,
      color: theme.dark ? theme.colors.whiteColor : theme?.colors?.blackColor
    },
    messageTextStyle: {
      marginBottom: 10,
      color: theme.dark ? theme.colors.whiteColor : theme?.colors?.blackColor
    },
    timeStampTextStyle: {
      color: theme?.colors?.gray1,
    },
    avatarStyle: {
      backgroundColor: 'transparent',
      height: 44,
      width: 44,
    },
  });
};

export default createComponentStyles;
