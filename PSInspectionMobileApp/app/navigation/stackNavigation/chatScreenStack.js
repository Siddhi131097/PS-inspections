import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import ChatListScreen from '../../features/chat-list';
import ChatScreen from '../../features/chat';
import Notifications from '../../features/notifications';

const Stack = createNativeStackNavigator();

export default function ChatScreenStack() {
  return (
    <Stack.Navigator initialRouteName="ChatList" screenOptions={{headerShown: false}}>
      <Stack.Screen name="ChatList" component={ChatListScreen} />
      <Stack.Screen name="ChatScreen" component={ChatScreen} />
      <Stack.Screen name="Notifications" component={Notifications} />
    </Stack.Navigator>
  );
}
