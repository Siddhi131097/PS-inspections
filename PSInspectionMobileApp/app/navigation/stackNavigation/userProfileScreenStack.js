import React, { lazy } from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import Notifications from '../../features/notifications';
import withSuspend from '../../shared/commonComponents/withSuspend';
import ManageUser from '../../features/manage-user';
import ProfileDetails from '../../features/manage-user/component/profileDetails';

const Stack = createNativeStackNavigator();

const EditAddressUserProfileScreen = lazy(() => import('../../features/edit-address-user-profile'));
const CreateJobLocationSelection = lazy(() => import('../../features/create-job-step-2'));

export default function UserProfileScreenStack({ route }) {
  const { type } = route.params || {};
  return (
    <Stack.Navigator initialRouteName="ManageUser" screenOptions={{headerShown: false}}>
      <Stack.Screen name="Notifications" component={Notifications} />
      <Stack.Screen name="ProfileDetails" component={ProfileDetails} />
      <Stack.Screen name="ManageUser" component={ManageUser} initialParams={{type}}/>
      <Stack.Screen name="EditAddressUserProfile" component={withSuspend(EditAddressUserProfileScreen)} />
      <Stack.Screen name="CreateJobLocationSelection" component={withSuspend(CreateJobLocationSelection)} />
    </Stack.Navigator>
  );
}
