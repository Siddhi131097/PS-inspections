import React from 'react';
import {View, Pressable} from 'react-native';
import {Text, Avatar} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useSelector} from 'react-redux';
import {useQuery} from '@apollo/client';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

import AllGraphqlConstant from '../../../../shared/graphQl/allGraphQlConstants';
import { safeFirst } from '../../../../shared/utils/helper/safeArrayAccess';

const ChatItem = ({item, navigation}) => {
  const userDetails = useSelector(state => state?.users?.userDetails);

  const currentUserId = userDetails?._id;

  const otherUser = item?.userData?.find(user => user?._id !== currentUserId);
  const lastMessage = safeFirst(item?.room);
  const isTyping = item?.typingUserIds?.length > 0 && item?.typingUserIds?.some(id => id !== currentUserId);

  const {data: userImageApiResponse} = useQuery(AllGraphqlConstant.GET_MEDIA, {
    variables: {
      id: otherUser?.profile?.profilePictureId,
    },
    skip: !otherUser?.profile?.profilePictureId,
  });

  const userImageUrl = userImageApiResponse?.getmedia?.media?.fileUrl;

  let formattedTime 
  if(lastMessage?.createdAt){
    const [month, day, year, hours, minutes, seconds] = lastMessage?.createdAt?.split(/[/ :]/)?.map(Number) || {};
    const utcDate = new Date(Date.UTC(year, month - 1, day, hours, minutes, seconds)); // Treat input as UTC
    // Convert to local time and format as hh:mm A
    formattedTime = utcDate.toLocaleString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const componentStyles = useThemedStyles(createComponentStyles);
  const {container, content, name, messageRow, message, time, badge, badgeText, nameTimeContainer, iconStyle} =
    componentStyles || {};

  const userName = otherUser?.profile?.firstName || otherUser?.profile?.lastName ? `${otherUser?.profile?.firstName ?? ""} ${otherUser?.profile?.lastName ?? ""}` : otherUser?.profile?.name ?? "";
  const companyName = userName ? userName : otherUser?.companyData?.name ?? otherUser?.company?.name

  const handlePressChatItem = () => {
    navigation.navigate('ChatScreen', {
      roomId: item?._id,
      dataOfOtherUser: {...otherUser, profileImageUrl: userImageUrl},
    });
  };

  return (
    <Pressable style={container} onPress={handlePressChatItem}>
      {userImageUrl ? (
        <Avatar.Image size={52} source={{uri: userImageUrl}} />
      ) : (
        <Avatar.Text size={52} label={companyName?.slice(0, 1)} />
      )}

      <View style={content}>
        <View style={nameTimeContainer}>
          <Text variant="ttCommonsProMediumLarge" style={name}>
            {`${companyName}`}
          </Text>
          {lastMessage?.createdAt && <Text style={time}>{formattedTime}</Text>}
        </View>

        <View style={messageRow}>
          {lastMessage?.status && (
            <Icon
              name={lastMessage?.status === 'read' ? 'check-all' : 'check'}
              color={lastMessage?.status === 'read' ? '#4fc3f7' : '#aaa'}
              size={16}
              style={iconStyle}
            />
          )}
          <Text variant="ttCommonsProRegularMedium" numberOfLines={1} style={message}>
            {isTyping ? translations?.typingStatus : lastMessage?.text ?? translations?.noMessagesText}
          </Text>
          {item?.unreadCount > 0 && (
            <View style={badge}>
              <Text style={badgeText}>{item?.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
};

export default ChatItem;
