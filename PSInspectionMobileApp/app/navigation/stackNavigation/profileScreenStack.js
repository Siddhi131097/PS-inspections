import React, { lazy } from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import Notifications from '../../features/notifications';
import EditProfile from '../../features/edit-profile';
import NotificationPreferences from '../../features/notificationPreferences';
import withSuspend from '../../shared/commonComponents/withSuspend';

const Stack = createNativeStackNavigator();

const EditAddressUserProfileScreen = lazy(() => import('../../features/edit-address-user-profile'));
const CreateJobLocationSelection = lazy(() => import('../../features/create-job-step-2'));

export default function ProfileScreenStack() {
  return (
    <Stack.Navigator initialRouteName="EditProfile" screenOptions={{headerShown: false}}>
      <Stack.Screen name="Notifications" component={Notifications} />
      <Stack.Screen name="EditProfile" component={EditProfile} />
      <Stack.Screen name="NotificationPreference" component={NotificationPreferences} />
      <Stack.Screen name="EditAddressUserProfile" component={withSuspend(EditAddressUserProfileScreen)} />
      <Stack.Screen name="CreateJobLocationSelection" component={withSuspend(CreateJobLocationSelection)} />
    </Stack.Navigator>
  );
}
