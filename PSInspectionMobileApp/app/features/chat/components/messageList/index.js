import React, {useCallback, useContext, useEffect, useRef, useState} from 'react';
import {Animated, FlatList, View, AppState} from 'react-native';
import {Text} from 'react-native-paper';

import {useQuery, useMutation, useSubscription} from '@apollo/client';
import {useSelector} from 'react-redux';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import {ThemeContext} from '../../../../shared/utils/theme/themeContext';
import createComponentStyles from './styles';

import Message from '../message';
import AllGraphqlConstant from '../../../../shared/graphQl/allGraphQlConstants';
import LoadingScreen from '../../../../shared/commonComponents/loadingScreen';

export default function MessageList({roomId}) {
  const userDetails = useSelector(state => state?.users?.userDetails);
  const appState = useRef(AppState.currentState);
  const [appStateVisible, setAppStateVisible] = useState(appState.current);
  const messagesRef = useRef([]);

  const {
    data: messagesFromDb,
    loading,
    refetch,
  } = useQuery(AllGraphqlConstant.GET_CHAT_MESSAGES, {
    variables: {
      roomId,
    },
    skip: !roomId,
    pollInterval: 2000, // Poll every 2 seconds to get new messages
  });

  const [updateMessageStatus] = useMutation(AllGraphqlConstant.UPDATE_MESSAGE_STATUS_MUTATION);
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);

  const dotAnimation = useRef(new Animated.Value(0));

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const componentStyles = useThemedStyles(createComponentStyles);
  const {messageListContainer, messageListContainerStyle, typingContainer, typingText} = componentStyles || {};

  // Subscription for typing updates in real time
  useSubscription(AllGraphqlConstant.UPDATE_ROOM_SUBSCRIPTION, {
    variables: {id: roomId},
    onData: ({data}) => {
      const {data: roomData} = data || {};

      setTypingUsers([]);
      const typingUserIds = roomData?.roomsupdateId?.typingUserIds;

      if (typingUserIds?.length > 0) {
        const othersTyping = typingUserIds?.filter(id => id !== userDetails?._id);
        setTypingUsers(othersTyping);
      } else {
        setTypingUsers([]);
      }
    },
  });

  // Function to update message status
  const updateMessageStatusInDB = useCallback(
    (messageId, newStatus) => {
      return updateMessageStatus({
        variables: {
          id: messageId,
          updates: {
            status: newStatus,
            updatedAt: new Date(),
            isRead: true,
          },
        },
      });
    },
    [updateMessageStatus],
  );

  // Function to check for new messages and update their status
  const checkForNewMessages = useCallback(
    currentMessages => {
      if (!currentMessages || !Array.isArray(currentMessages)) {
        return;
      }

      const previousMessages = messagesRef.current;

      // Find messages that exist in current but not in previous (i.e., new messages)
      const newMessages = currentMessages.filter(
        currentMsg => !previousMessages.some(prevMsg => prevMsg._id === currentMsg._id),
      );

      // For new messages not from current user, update to delivered
      if (appStateVisible === 'active') {
        newMessages.forEach(msg => {
          if (msg.userId !== userDetails?._id && msg.status === 'sent') {
            updateMessageStatusInDB(msg._id, 'delivered');
          }
        });
      }

      // Update our reference of previous messages
      messagesRef.current = currentMessages;
    },
    [appStateVisible, updateMessageStatusInDB, userDetails?._id],
  );

  // Function to update messages to read status
  const updateMessagesToRead = useCallback(() => {
    // Only update messages not sent by the current user and not already read
    const messagesNeedingUpdate = messages.filter(
      msg => msg.userId !== userDetails?._id && (msg.status === 'sent' || msg.status === 'delivered'),
    );

    const updatePromises = messagesNeedingUpdate.map(msg => updateMessageStatusInDB(msg._id, 'read'));

    return Promise.all(updatePromises);
  }, [messages, updateMessageStatusInDB, userDetails?._id]);

  // Update local messages state when data changes
  useEffect(() => {
    let timer;
    if (messagesFromDb?.allmessagess?.messagess) {
      const newMessages = messagesFromDb.allmessagess.messagess;

      // Check for new messages and update status if needed
      checkForNewMessages(newMessages);

      // Update local state
      setMessages(newMessages);

      // Mark messages as read when they are loaded and app is active and visible
      if (appStateVisible === 'active') {
        timer = setTimeout(() => {
          updateMessagesToRead();
        }, 1000); // Small delay to ensure UI renders first
      }

      return () => {
        clearTimeout(timer);
      };
    }
  }, [messagesFromDb?.allmessagess?.messagess, checkForNewMessages, updateMessagesToRead, appStateVisible]);

  // Monitor app state changes
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (appState.current === 'background' && nextAppState === 'active') {
        // App has come to the foreground, refetch messages
        refetch();
      }
      appState.current = nextAppState;
      setAppStateVisible(nextAppState);
    });

    return () => {
      subscription.remove();
    };
  }, [refetch]);

  useEffect(() => {
    const animationRef = dotAnimation.current;
    animationRef?.stopAnimation();

    if (typingUsers?.length > 0) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(animationRef, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(animationRef, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      animationRef?.setValue(0);
    }
  }, [typingUsers?.length]);

  const renderMessage = useCallback(({item}) => <Message item={item} />, []);

  const renderTypingIndicator = () => {
    if (typingUsers.length === 0) {
      return null;
    }

    const typingTextContent =
      typingUsers.length === 1 ? translations?.someoneIsTyping : translations?.multipleUsersTyping;

    return (
      <View style={typingContainer}>
        <Text style={typingText}>{typingTextContent}</Text>
        <Animated.Text
          style={[
            typingText,
            {
              opacity: dotAnimation.current?.interpolate({
                inputRange: [0, 1],
                outputRange: [0.3, 1],
              }),
            },
          ]}>
          ...
        </Animated.Text>
      </View>
    );
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <View style={messageListContainer}>
      <FlatList
        style={messageListContainer}
        contentContainerStyle={messageListContainerStyle}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={item => item?._id}
        inverted
        onViewableItemsChanged={info => {
          // When messages become viewable, update status to read
          if (info.viewableItems.length > 0 && appStateVisible === 'active') {
            updateMessagesToRead();
          }
        }}
        viewabilityConfig={{
          itemVisiblePercentThreshold: 50,
        }}
      />
      {renderTypingIndicator()}
    </View>
  );
}
