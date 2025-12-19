import React from 'react';
import {Linking, Text, TouchableOpacity, View} from 'react-native';
import {Avatar, useTheme} from 'react-native-paper';
import {FlatList} from 'react-native-gesture-handler';
import {useToast} from 'react-native-toast-notifications';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import {callNumber, getCountryCode} from '../../../shared/utils/helper/function';
import {safeFirst} from '../../../shared/utils/helper/safeArrayAccess';
import createStyles from '../styles';

import ChatIcon from '../../../assets/SVG/ChatIcon';
import PhoneIcon from '../../../assets/SVG/PhoneIcon';
import {useSelector} from 'react-redux';

const AssignInspector = ({data, navigation, userCommon, isInspectorAssignPending}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useTheme();
  const toast = useToast();
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const userDetails = useSelector(state => state?.users?.userDetails);
  const {
    inspectorRow,
    avatar,
    inspectorName,
    inspectorLicense,
    buttonRow,
    chatButton,
    chatText,
    callButton,
    callText,
    maxHeight,
    applyGap,
    inspectorSubtitle,
  } = styles;

  const handleRedirectionToChatScreen = inspectorData => {    
    navigation.navigate('ChatScreen', {dataOfOtherUser: inspectorData});
  };

  const handleEmailPress = (email) => {
    if (!email) {
      toast.show('Email address not available', {type: 'warning'});
      return;
    }
    Linking.openURL(`mailto:${email}`);
  };
  
  const renderComponent = ({item}) => {
    
    const name = item?.profile?.firstName || item?.profile?.lastName ? `${item?.profile?.firstName ?? ""} ${item?.profile?.lastName ?? ""}` : item?.profile?.name ?? "";
    
    const companyName = name ? name : item?.company?.name
    
    return (<View>
      <View style={[inspectorRow]}>
        {item?.profileImageUrl ? (
          <Avatar.Image size={40} source={{uri: item?.profileImageUrl}} style={avatar} />
        ) : (
          <Avatar.Text size={40} label={companyName && companyName?.length > 0 ? companyName?.charAt(0)?.toUpperCase() : 'A'} style={avatar} />
        )}
        <View >
          <Text style={inspectorName}>{`${companyName ?? "No Name Given"}`}</Text>
          {(userDetails?.roles === 'inspector' || (userDetails?.roles === 'admin' && !isInspectorAssignPending)) && (
            <TouchableOpacity onPress={() => handleEmailPress(safeFirst(data?.emails)?.address)} style={{marginRight: 30}}>
              <Text style={inspectorSubtitle}>{safeFirst(data?.emails)?.address || "No Address Given!!"}</Text>
            </TouchableOpacity>
          )}
          {(userDetails?.roles === 'customer' || (userDetails?.roles === 'admin' && isInspectorAssignPending)) && (
            <Text style={inspectorLicense}>
              {translations?.license}: {data?.license ?? 'PSE-2025-003'}
            </Text>
          )}
        </View>
      </View>
      {isInspectorAssignPending && userCommon && (
        <View style={styles.acceptJobWrap}>
          <Text style={styles.acceptJobText}>* {translations?.jobAcceptingPending}</Text>
        </View>
      )}

      {/* Action Buttons */}
      <View style={buttonRow}>
        <TouchableOpacity style={chatButton} onPress={() => handleRedirectionToChatScreen(item)}>
          <ChatIcon color={theme.colors.secondary} size={22} viewBox="0 0 28 28" />
          <Text style={chatText}>{translations?.chat}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          disabled={!item?.profile?.mobileNumber}
          style={[callButton, !item?.profile?.mobileNumber && { borderColor: 'gray' }]}
          onPress={() => {
            callNumber(item?.profile?.mobileNumber)
          }}>
          <PhoneIcon color={!item?.profile?.mobileNumber ? 'gray' : theme.colors.primary} height={24} width={23} viewBox="0 0 23 23" fullyFilled />
          <Text style={[callText, !item?.profile?.mobileNumber && { color: 'gray' }]}>{translations?.call}</Text>
        </TouchableOpacity>
      </View>
    </View>)
  }

  return (
    <View>
      {Array.isArray(data) && data.length > 0 ? (
        <FlatList
          data={data}
          renderItem={renderComponent}
          style={maxHeight}
          contentContainerStyle={applyGap}
          keyExtractor={item => item?._id}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        renderComponent({item: data})
      )}
    </View>
  );
};

export default AssignInspector;
