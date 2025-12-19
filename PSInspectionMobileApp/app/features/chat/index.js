import React, {useCallback} from 'react';
import {SafeAreaView, StatusBar} from 'react-native';
import {useDispatch} from 'react-redux';
import {useTheme} from 'react-native-paper';
import {useFocusEffect} from '@react-navigation/native';

import useChatRoom from './hooks/useChatRoom';

import useThemedStyles from '../../shared/utils/theme/useThemedStyles';
import {setActiveChatRoomId} from '../../shared/store/slices/chatSlice';
import CommonAppBarHeader from '../../shared/commonComponents/commonAppBarHeader';

import MessageInput from './components/messageInput';
import ChatHeader from './components/chatHeader';
import MessageList from './components/messageList';

import createComponentStyles from './styles';

export default function ChatScreen({navigation, route}) {
  const {roomId, dataOfOtherUser} = route?.params || {};

  const theme = useTheme();
  const dispatch = useDispatch();

  const activeRoomId = useChatRoom({roomId, dataOfOtherUser});

  const componentStyles = useThemedStyles(createComponentStyles);
  const {container} = componentStyles || {};

  useFocusEffect(
    useCallback(() => {
      dispatch(setActiveChatRoomId(activeRoomId));
      return () => dispatch(setActiveChatRoomId(null));
    }, [activeRoomId]),
  );

  return (
    <SafeAreaView style={container}>
      <StatusBar barStyle="light-content" backgroundColor={theme?.colors?.primary} />
      <CommonAppBarHeader navigation={navigation} showShadow>
        <ChatHeader profileData={dataOfOtherUser} />
      </CommonAppBarHeader>
      {/* Message List */}
      <MessageList roomId={activeRoomId} />
      {/* Input Container */}
      <MessageInput roomId={activeRoomId} />
    </SafeAreaView>
  );
}
