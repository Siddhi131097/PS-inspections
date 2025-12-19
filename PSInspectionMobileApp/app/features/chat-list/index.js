import React, {useCallback, useEffect, useState} from 'react';
import {FlatList, SafeAreaView, StatusBar} from 'react-native';
import {useTheme} from 'react-native-paper';
import {useFocusEffect} from '@react-navigation/native';

import {useSelector} from 'react-redux';
import {useLazyQuery, useQuery, useSubscription} from '@apollo/client';

import useThemedStyles from '../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

import UserChatSummary from './components/userChatSummary';
import LogoHeader from '../../shared/commonComponents/logoHeader';
import AllGraphqlConstant from '../../shared/graphQl/allGraphQlConstants';
import LoadingScreen from '../../shared/commonComponents/loadingScreen';
import RoomSubscription from './components/roomSubscription';
import EmptyChatList from './components/emptyChatList';

export default function ChatListScreen({navigation}) {
  const theme = useTheme();

  const [rooms, setRooms] = useState([]);
  const [unreadCount, setUnreadCount] = useState({});

  const userDetails = useSelector(state => state?.users?.userDetails);

  const {
    data: chatRooms,
    loading,
    refetch,
  } = useQuery(AllGraphqlConstant.GET_ROOMS_FOR_USER, {
    variables: {
      userId: userDetails?._id,
    },
    skip: !userDetails?._id,
  });

  const [getUnreadCount] = useLazyQuery(AllGraphqlConstant.GET_UNREAD_MESSAGES_COUNT_QUERY);

  useSubscription(AllGraphqlConstant.NEW_MESSAGE_SUBSCRIPTION, {
    skip: rooms?.length === 0,
    onData: ({data}) => {
      refetch().then(res => {
        res?.data?.allroomss?.roomss?.length > 0 &&
          res?.data?.allroomss?.roomss?.forEach(async room => {
            const countRes = await getUnreadCount({
              variables: {
                roomId: room?._id,
                userId: userDetails?._id,
              },
            });
            const count = countRes?.data?.allmessagess?.Meta?.count;

            setUnreadCount(prev => ({...prev, [room?._id]: count}));
          });
      });
    },
    onError: error => console.log('New message subscription error: ', error),
  });

  const componentStyles = useThemedStyles(createComponentStyles);
  const {container, flex1} = componentStyles || {};

  const handleRoomUpdate = useCallback(updatedRoom => {
    setRooms(prev =>
      prev.map(room =>
        room?._id === updatedRoom?._id
          ? {...room, typingUserIds: updatedRoom?.typingUserIds, unreadCount: updatedRoom?.unreadCount}
          : room,
      ),
    );
  }, []);

  const renderListItem = useCallback(
    ({item}) => (
      <>
        <UserChatSummary item={{unreadCount: unreadCount?.[item?._id], ...item}} navigation={navigation} />
        <RoomSubscription roomId={item?._id} onRoomUpdate={handleRoomUpdate} />
      </>
    ),

    [navigation, handleRoomUpdate, unreadCount],
  );
  useEffect(() => {
    if (chatRooms?.allroomss?.roomss?.length > 0) {
      setRooms(chatRooms?.allroomss?.roomss);
    }
  }, [chatRooms]);

  // * fetch unread count again after focusing on the page
  useFocusEffect(
    useCallback(() => {
      refetch().then(res => {
        res?.data?.allroomss?.roomss?.length > 0 &&
          res?.data?.allroomss?.roomss?.forEach(async room => {
            const countRes = await getUnreadCount({
              variables: {
                roomId: room?._id,
                userId: userDetails?._id,
              },
            });
            const count = countRes?.data?.allmessagess?.Meta?.count;

            setUnreadCount(prev => ({...prev, [room?._id]: count}));
          });
      });
    }, [getUnreadCount, refetch, userDetails?._id]),
  );

  return (
    <SafeAreaView style={flex1}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.whiteColor} />
      <LogoHeader navigation={navigation} showShadow />

      {loading ? (
        <LoadingScreen />
      ) : (
        <FlatList
          style={container}
          data={rooms}
          renderItem={renderListItem}
          // contentContainerStyle={flex1}
          keyExtractor={item => item?._id}
          ListEmptyComponent={EmptyChatList}
        />
      )}
    </SafeAreaView>
  );
}
