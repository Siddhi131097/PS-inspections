import {useEffect, useState} from 'react';

import {useSelector} from 'react-redux';
import {useMutation, useQuery} from '@apollo/client';

import AllGraphqlConstant from '../../../shared/graphQl/allGraphQlConstants';
import { safeFirst } from '../../../shared/utils/helper/safeArrayAccess';

export default function useChatRoom({roomId, dataOfOtherUser}) {
  const userDetails = useSelector(state => state?.users?.userDetails);

  const [activeRoomId, setActiveRoomId] = useState(roomId || null);
  const [hasAttemptedRoomCreation, setHasAttemptedRoomCreation] = useState(false);

  const {data: roomExistsData} = useQuery(AllGraphqlConstant.CHECK_ROOM_EXISTS, {
    variables: {
      userIds: [userDetails?._id, dataOfOtherUser?._id],
    },
    skip: !userDetails?._id || !dataOfOtherUser?._id,
    fetchPolicy:'network-only'
  });

  const [createRoom] = useMutation(AllGraphqlConstant.CREATE_CHAT_ROOM_MUTATION);

  useEffect(() => {
    if (!userDetails?._id || !dataOfOtherUser?._id || !roomExistsData) {
      return;
    }

    const roomCount = roomExistsData?.allroomss?.Meta?.count || 0;

    if (roomCount > 0) {
      setActiveRoomId(safeFirst(roomExistsData?.allroomss?.roomss)?._id);
      return;
    }

    if (hasAttemptedRoomCreation) {
      return;
    }

    (async () => {
      try {
        setHasAttemptedRoomCreation(true);
        const {data: createRoomData} = await createRoom({
          variables: {
            rooms: {
              userIds: [userDetails?._id, dataOfOtherUser?._id],
            },
          },
        });
        setActiveRoomId(createRoomData?.createrooms?.rooms?._id);
      } catch (error) {
        throw error
      }
    })();
  }, [roomExistsData, hasAttemptedRoomCreation, userDetails?._id, dataOfOtherUser?._id]);

  return activeRoomId;
}
