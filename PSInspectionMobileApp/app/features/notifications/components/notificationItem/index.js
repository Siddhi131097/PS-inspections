import React from 'react';
import {TouchableHighlight, View} from 'react-native';
import {Avatar, Card, Text, useTheme} from 'react-native-paper';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

import NotificationIcon from '../notificationIcon';
import MarkAsReadIcon from '../../../../assets/SVG/MarkAsReadIcon';
import TrashIcon from '../../../../assets/SVG/TrashIcon';
import VerticalDotsMenu from '../../../../shared/commonComponents/verticalDotsMenu';

import {formatNotificationTime} from '../../../../shared/utils/helper/function';
import {useMutation} from '@apollo/client';
import AllGraphqlConstant from '../../../../shared/graphQl/allGraphQlConstants';

const LeftSideIcon = ({theme}) => {
  const componentStyles = useThemedStyles(createComponentStyles);

  const {avatarStyle} = componentStyles || {};

  return <Avatar.Icon style={[avatarStyle, { backgroundColor: theme.dark ? theme.colors.whiteColor : 'transparent' }]} icon={NotificationIcon} size={40} color={theme.dark ? theme.colors.whiteColor : theme?.colors?.blackColor} />;
};

export default function NotificationItem({item, handleClearNotification, handleMarkAsRead}) {
  const theme = useTheme();

  const {title, message, date, markAsRead, userId, _id: notificationId} = item || {};

  const componentStyles = useThemedStyles(createComponentStyles);

  const {
    touchableStyle,
    cardStyle,
    readItem,
    unreadItem,
    contentContainer,
    notificationContainer,
    titleStyle,
    messageTextStyle,
    timeStampTextStyle,
    textContainer,
    dotsContainer,
  } = componentStyles || {};

  const handlePress = () => {
    // TODO: Handle Navigation According to Notification API Response
    console.log('%c Line:44 🌰: Press on notification', 'color:#7f2b82');
  };

  const VERTICAL_MENU_ITEMS = [
    {
      id: 1,
      title: 'markAsRead',
      icon: MarkAsReadIcon,
      color: 'teal',
      callBack: () => handleMarkAsRead(notificationId, !markAsRead),
    },
    {id: 2, title: 'clear', icon: TrashIcon, color: 'red', callBack: () => handleClearNotification(notificationId)},
  ];

  return (
    <TouchableHighlight
      onPress={handlePress}
      underlayColor={theme?.colors?.gray11}
      activeOpacity={0.7}
      style={touchableStyle}>
      <Card style={[cardStyle, markAsRead ? readItem : unreadItem]} mode="contained">
        <View style={contentContainer}>
          <LeftSideIcon theme={theme}/>
          <View style={notificationContainer}>
            <View style={textContainer}>
              <Text style={titleStyle} variant="ttCommonsProMediumLarge">
                {title}
              </Text>
              <Text style={messageTextStyle} numberOfLines={2} ellipsizeMode="tail" variant="ttCommonsProThinSmall">
                {message}
              </Text>
              <Text style={timeStampTextStyle} variant="ttCommonsProRegularSmall">
                {formatNotificationTime(date)}
              </Text>
            </View>
            <View style={dotsContainer} onStartShouldSetResponder={() => true}>
              <VerticalDotsMenu
                items={VERTICAL_MENU_ITEMS.filter(menuItem => !(markAsRead && menuItem.title === 'markAsRead'))}
              />
            </View>
          </View>
        </View>
      </Card>
    </TouchableHighlight>
  );
}
