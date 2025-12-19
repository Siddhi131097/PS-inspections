import React, {lazy} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import Home from '../../features/home';
import CreateJobScreen from '../../features/create-job';
import UpdateJobScreen from '../../features/update-job';

import withSuspend from '../../shared/commonComponents/withSuspend';
import SiteList from '../../features/site-list';
import Notifications from '../../features/notifications';
import JobDetailsScreen from '../../features/job-details';

const CreateJobLocationSelection = lazy(() => import('../../features/create-job-step-2'));

const Stack = createNativeStackNavigator();

export default function CreateJobScreenStack() {
  return (
    <Stack.Navigator initialRouteName="CreateJob" screenOptions={{headerShown: false}}>
      <Stack.Screen name="CreateJob" component={CreateJobScreen} />
      <Stack.Screen name="CreateJobLocationSelection" component={withSuspend(CreateJobLocationSelection)} />
      <Stack.Screen name="UpdateJob" component={UpdateJobScreen} />
      <Stack.Screen name="Home" component={Home} />
      <Stack.Screen name="SiteList" component={SiteList} />
      <Stack.Screen name="JobDetails" component={JobDetailsScreen} />      
      <Stack.Screen name="Notifications" component={Notifications} />
    </Stack.Navigator>
  );
}
