import React, {useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {View} from 'react-native';
import {IconButton, TextInput} from 'react-native-paper';

import {useMutation} from '@apollo/client';
import {useSelector} from 'react-redux';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

import AllGraphqlConstant from '../../../../shared/graphQl/allGraphQlConstants';
import SendIcon from '../../../../assets/SVG/SendIcon';

import debounce from 'lodash.debounce';
import useManualOfflineMode from '../../../../shared/hooks/useManualOfflineMode';
import useIsOffline from '../../../../shared/hooks/useIsOffline';
import { useToast } from 'react-native-toast-notifications';

export default function MessageInput({roomId}) {
  const [sendMessageMutation, {loading: sendMessageLoading}] = useMutation(AllGraphqlConstant.SEND_MESSAGE_MUTATION);
  const [updateTyping] = useMutation(AllGraphqlConstant.UPDATE_TYPING_STATUS_MUTATION);

  const [inputText, setInputText] = useState('');
  
  const userDetails = useSelector(state => state.users.userDetails);
  
  const {isManualOffline} = useManualOfflineMode();
  const isCurrentUserNotInspector = userDetails?.roles !== 'inspector';
  const networkOffline = useIsOffline(isManualOffline);
  const isOfflineCheck = useIsOffline();
  const isOffline = isCurrentUserNotInspector ? isOfflineCheck : isManualOffline || networkOffline;
  const toast = useToast();

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const componentStyles = useThemedStyles(createComponentStyles);
  const {inputContainer, input, inputOutLineStyle, sendButton} = componentStyles || {};

  const debouncedAddTyping = useCallback(
    debounce(async text => {
      if (!text.trim()) {
        return;
      }
      await updateTyping({
        variables: {
          roomId,
          updates: {
            typingUserIds_ADDTOSET: [userDetails?._id],
          },
        },
      })
        .then(res => {})
        .catch(error => {});
    }, 500),
    [],
  );

  const debouncedRemoveTyping = useCallback(
    debounce(async text => {
      await updateTyping({
        variables: {
          roomId,
          updates: {
            typingUserIds_PULL: [userDetails?._id],
          },
        },
      })
        .then(res => {})
        .catch(error => {});
    }, 1000),
    [],
  );

  const removeTypingStatus = async () => {
    await updateTyping({
      variables: {
        roomId,
        updates: {
          typingUserIds_PULL: [userDetails?._id],
        },
      },
    })
      .then(res => {})
      .catch(error => {});
  };

  const sendMessage = () => {  
    if (isOffline) {
      toast.show('You are currently offline. Please reconnect to the internet to continue chat.', {
        type: 'warning',
        placement: 'top',
      });
      return;
    }
    if (!inputText.trim()) {
      return;
    }

    // Cancel any pending typing updates
    debouncedAddTyping?.cancel();
    debouncedRemoveTyping?.cancel();

    // Immediately remove typing status
    removeTypingStatus();

    sendMessageMutation({
      variables: {
        messages: {
          userId: userDetails?._id,
          roomId,
          status: 'sent',
          text: inputText,
          isRead: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
    })
      .then(res => {
        setInputText('');
      })
      .catch(error => {
        setInputText('');
      });
  };

  const handleTyping = async text => {
    setInputText(text);
    debouncedAddTyping(text);
    debouncedRemoveTyping();
  };

  useEffect(() => {
    return () => {
      debouncedAddTyping?.cancel();
      debouncedRemoveTyping?.cancel();
    };
  }, [debouncedAddTyping, debouncedRemoveTyping]);

  return (
    <View style={inputContainer}>
      <TextInput
        style={input}
        outlineStyle={inputOutLineStyle}
        value={inputText}
        onChangeText={text => handleTyping(text)}
        mode="outlined"
        outlineColor="transparent"
        activeOutlineColor="transparent"
        placeholder={translations?.typeAMessage}
      />
      <IconButton
        icon={SendIcon}
        iconColor="white"
        style={sendButton}
        size={28}
        containerColor="primary"
        onPress={sendMessage}
        loading={sendMessageLoading}
      />
    </View>
  );
}
