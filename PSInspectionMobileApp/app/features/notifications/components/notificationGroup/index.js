import React from 'react';
import {View} from 'react-native';
import {Text} from 'react-native-paper';

import NotificationItem from '../notificationItem';
import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

export default function NotificationGroup({title, notifications = [], handleClearNotification, handleMarkAsRead}) {
  const componentStyles = useThemedStyles(createComponentStyles);

  const {notificationContainer, titleContainer, titleTextStyle, dividerStyle} = componentStyles || {};

  if (notifications.length === 0) {
    return null;
  }

  return (
    <>
      <View style={titleContainer} key={title.id}>
        <Text style={titleTextStyle} variant="ttCommonsProRegularMedium">
          {title}
        </Text>
        <View style={dividerStyle} />
      </View>

      <View style={notificationContainer}>
        {notifications.map(notification => (
          <NotificationItem
            key={notification.id}
            item={notification}
            handleMarkAsRead={handleMarkAsRead}
            handleClearNotification={handleClearNotification}
          />
        ))}
      </View>
    </>
  );
}
