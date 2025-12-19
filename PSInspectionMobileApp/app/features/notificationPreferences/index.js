import React, {Fragment, useEffect, useState} from 'react';
import {SafeAreaView, View, Alert, Linking} from 'react-native';
import {Divider} from 'react-native-paper';
import {checkNotifications, requestNotifications} from 'react-native-permissions';

import useThemedStyles from '../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

import CommonAppBarHeader from '../../shared/commonComponents/commonAppBarHeader';
import Preference from './components/preference';
import {useSelector} from 'react-redux';

const initialPreferences = [
  {
    id: 1,
    title: 'emailNotifications',
    description: 'emailNotificationsDescription',
    status: true,
  },
  {
    id: 2,
    title: 'pushNotifications',
    description: 'pushNotificationDescription',
    status: false,
  },
];

export default function NotificationPreferences({navigation}) {
  const [preferences, setPreferences] = useState(initialPreferences);

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const componentStyles = useThemedStyles(createComponentStyles);
  const {container, flex1, dividerContainer} = componentStyles || {};

  // Initial check if push permission is already granted
  useEffect(() => {
    (async () => {
      const {status} = await checkNotifications();
      if (status === 'granted') {
        setPreferences(prev => prev.map(item => (item.title === 'pushNotifications' ? {...item, status: true} : item)));
      }
    })();
  }, []);

  const handleToggle = async (id, currentStatus, title) => {
    // For pushNotifications only
    if (title === 'pushNotifications') {
      if (!currentStatus) {
        // Going from OFF → ON: request permission
        const {status: permissionStatus} = await requestNotifications(['alert', 'sound']);
        if (permissionStatus !== 'granted') {
          Alert.alert('Permission Required', 'Please enable notifications in Settings to receive updates.');
          return;
        }
      } else {
        Alert.alert(
          'Permission Required',
          'If you wish to stop receiving updates, turn off notifications in Settings.',
          [
            {text: 'Open Settings', onPress: () => Linking.openSettings()},
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => {
                setPreferences(prev =>
                  prev.map(item => (item.title === 'pushNotifications' ? {...item, status: true} : item)),
                );
              },
            },
          ],
        );
      }

      // NOTE: if toggling from ON → OFF, we don’t revoke OS permission
    }

    // Toggle the preference
    setPreferences(prev => prev.map(item => (item.id === id ? {...item, status: !currentStatus} : item)));
  };

  return (
    <SafeAreaView style={flex1}>
      <CommonAppBarHeader title={translations?.notificationPreferences} navigation={navigation} showShadow />
      <View style={container}>
        {preferences.map((preference, idx) => (
          <Fragment key={preference.id}>
            <Preference
              preference={preference}
              onToggle={() => handleToggle(preference.id, preference.status, preference.title)}
            />
            {preferences.length - 1 !== idx && (
              <View style={dividerContainer}>
                <Divider />
              </View>
            )}
          </Fragment>
        ))}
      </View>
    </SafeAreaView>
  );
}
