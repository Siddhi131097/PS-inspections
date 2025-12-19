import React from 'react';
import {View} from 'react-native';
import {Icon, Text, useTheme} from 'react-native-paper';

import {useSelector} from 'react-redux';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

const ICON_CONFIG = {
  sent: 'check',
  delivered: 'check-all',
  read: 'check-all',
};

// TODO: Message Content can be anything it can photo, video or pdf files
// TODO: So Display photos, videos and pdf through the app like the other apps does
export default function Message({item}) {
  const theme = useTheme();

  const userDetails = useSelector(state => state.users.userDetails);

  const currentUserId = userDetails?._id;
  const isCurrentUser = item?.userId === currentUserId;

  let formattedTime = '';

  if (item?.createdAt) {
    const [month, day, year, hours, minutes, seconds] = item?.createdAt?.split(/[/ :]/)?.map(Number) || {};
    const utcDate = new Date(Date.UTC(year, month - 1, day, hours, minutes, seconds)); // Treat input as UTC
    // Convert to local time and format as hh:mm A
    formattedTime = utcDate.toLocaleString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  const componentStyles = useThemedStyles(createComponentStyles);
  const {
    messageContainer,
    myMessageContainer,
    otherUserMessageContainer,
    bubbleWrapper,
    messageBubble,
    myUserBubble,
    otherUserBubble,
    messageTimeContainer,
    messageTime,
    bubbleTail,
    myUserTail,
    otherUserTail,
  } = componentStyles || {};

  return (
    <View style={[messageContainer, isCurrentUser ? myMessageContainer : otherUserMessageContainer]}>
      <View style={bubbleWrapper}>
        {/* Main Bubble */}
        <View style={[messageBubble, isCurrentUser ? myUserBubble : otherUserBubble]}>
          <Text variant="ttCommonsProRegularExtraLarge" style={{color: theme.dark ? theme.colors.blackColor: theme.colors.blackColor}}>{item?.text}</Text>
          <View style={messageTimeContainer}>
            <Text variant="ttCommonsProRegularSmall" style={messageTime}>
              {formattedTime}
            </Text>
            {isCurrentUser && (
              <Icon
                source={ICON_CONFIG?.[item?.status]}
                color={item?.status === 'read' ? theme?.colors?.secondary : theme?.colors?.gray1}
                size={12}
              />
            )}
          </View>
        </View>

        {/* Tail/Arrow */}
        <View style={[bubbleTail, isCurrentUser ? myUserTail : otherUserTail]} />
      </View>
    </View>
  );
}
