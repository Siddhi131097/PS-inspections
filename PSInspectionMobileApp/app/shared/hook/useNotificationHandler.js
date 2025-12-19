import { useEffect } from 'react';
import { Alert, AppState } from 'react-native';
import { useSubscription } from '@apollo/client';
import { useDispatch, useSelector } from 'react-redux';

import AllGraphqlConstant from '../graphQl/allGraphQlConstants';
import { setAppVisibility } from '../store/slices/appStateSlice';
import { useSendNotificationMutation } from '../api/authServices';

export default function useNotificationHandler() {
  const dispatch = useDispatch();

  const appStateVisible = useSelector(state => state.appState.visibility); // 'active' or 'background'
  const userDetails = useSelector(state => state.users.userDetails);
  const currentRoomId = useSelector(state => state.chat.activeChatRoomId);
  // const [sendNotification] = useSendNotificationMutation();

  // ✅ Track App State
  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      dispatch(setAppVisibility(state));
    });
    return () => sub.remove();
  }, [dispatch]);

  // ✅ Subscription to New Messages
  useSubscription(AllGraphqlConstant.NEW_MESSAGE_SUBSCRIPTION, {
    skip: !userDetails?._id,
    onData: async ({ data }) => {
      const newMessage = data?.data?.messagescreate;
      if (!newMessage) return;
    
      const isFromOtherUser = newMessage.userId !== userDetails._id;
      const newRoomId = newMessage.roomId;
    
      const shouldNotify =
        isFromOtherUser &&
        (currentRoomId !== newRoomId || appStateVisible !== 'active');
    
      if (shouldNotify) {
        const payload = {
          notificationFor: 'handleChatNotification',
          data: {
            notificationName: 'chatNotification',
            senderId: newMessage.userId,
            receiverId: userDetails._id,
            message: newMessage.text,
          },
        };
        // Alert.alert("hey New message",`new message text ${newMessage.text}`)
        // await sendNotification(payload).unwrap();
      }
    }
  });
}
