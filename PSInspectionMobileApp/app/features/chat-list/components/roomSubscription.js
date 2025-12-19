import {useQuery, useSubscription} from '@apollo/client';
import AllGraphqlConstant from '../../../shared/graphQl/allGraphQlConstants';
import {useSelector} from 'react-redux';
import {useEffect} from 'react';

export default function RoomSubscription({roomId, onRoomUpdate}) {
  const userDetails = useSelector(state => state?.users?.userDetails);
  const currentUserId = userDetails?._id;

  const {data: unreadData} = useQuery(AllGraphqlConstant.GET_UNREAD_MESSAGES_COUNT_QUERY, {
    variables: {roomId, userId: currentUserId},
    skip: !roomId || !currentUserId,
  });

  useSubscription(AllGraphqlConstant.UPDATE_ROOM_SUBSCRIPTION, {
    variables: {
      id: roomId,
    },
    onData: ({data}) => {
      const updatedRoom = data?.data?.roomsupdateId;

      if (updatedRoom) {
        onRoomUpdate(updatedRoom);
      }
    },
    onError: error => console.log('Room Subscription error: ', error),
  });

  useEffect(() => {
    if (unreadData?.allmessagess?.Meta?.count !== undefined) {
      onRoomUpdate({_id: roomId, unreadCount: unreadData?.allmessagess?.Meta?.count});
    }
  }, [unreadData, roomId, onRoomUpdate]);

  return null;
}
