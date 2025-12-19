import React, {lazy} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import Notifications from '../../features/notifications';
import Account from '../../features/account';
import EditProfile from '../../features/edit-profile';
import NotificationPreferences from '../../features/notificationPreferences';
import withSuspend from '../../shared/commonComponents/withSuspend';
import SiteList from '../../features/site-list';
import FAQ from '../../features/FAQ';
import ContactUs from '../../features/contactus';

const EditAddressUserProfileScreen = lazy(() => import('../../features/edit-address-user-profile'));
const CreateJobLocationSelection = lazy(() => import('../../features/create-job-step-2'));

const Stack = createNativeStackNavigator();

export default function AccountScreenStack() {
  return (
    <Stack.Navigator initialRouteName="Account" screenOptions={{headerShown: false}}>
      <Stack.Screen name="Account" component={Account} />
      <Stack.Screen name="Notifications" component={Notifications} />
      <Stack.Screen name="EditProfile" component={EditProfile} />
      <Stack.Screen name="NotificationPreference" component={NotificationPreferences} />
      <Stack.Screen name="EditAddressUserProfile" component={withSuspend(EditAddressUserProfileScreen)} />
      <Stack.Screen name="CreateJobLocationSelection" component={withSuspend(CreateJobLocationSelection)} />
      <Stack.Screen name="SiteList" component={SiteList} />
      <Stack.Screen name="FaqScreen" component={FAQ} />
      <Stack.Screen name="ContactUs" component={ContactUs} />
    </Stack.Navigator>
  );
}
