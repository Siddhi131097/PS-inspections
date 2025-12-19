import React, {lazy} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import Home from '../../features/home';
import Notifications from '../../features/notifications';
import CreateJobScreen from '../../features/create-job';
import UpdateJobScreen from '../../features/update-job';

import withSuspend from '../../shared/commonComponents/withSuspend';
import SelectInspectorScreen from '../../features/home/subComponent/selectInspectorScreen';
import ChatScreen from '../../features/chat';
import PhotoUploadList from '../../features/job-completion/component/PhotoUpload';
import JobCompletionForm from '../../features/job-completion';
import JobCompletionSummary from '../../shared/commonComponents/jobCompletionSummary';
import InspectorHome from '../../features/inspector-home-screen';
import { useSelector } from 'react-redux';
import JobsDayCalendar from '../../features/create-job-step-2/components/JobCalendarView';
import JobDetailsScreen from '../../features/job-details';

const CreateJobLocationSelection = lazy(() => import('../../features/create-job-step-2'));

const Stack = createNativeStackNavigator();

export default function HomeScreenStack() {
  const userDetails = useSelector(state => state.users.userDetails);
  const isInspector = userDetails?.roles === "inspector";
  return (
    <Stack.Navigator initialRouteName={"Home"} screenOptions={{headerShown: false}}>
      <Stack.Screen name="Home" component={isInspector ? InspectorHome : Home} />
      <Stack.Screen name="Notifications" component={Notifications} />
      <Stack.Screen name="CreateJob" component={CreateJobScreen} />
      <Stack.Screen name="CreateJobLocationSelection" component={withSuspend(CreateJobLocationSelection)} />
      <Stack.Screen name="UpdateJob" component={UpdateJobScreen} />
      <Stack.Screen name="JobDetails" component={JobDetailsScreen} />   
      <Stack.Screen name="PhotoUpload" component={PhotoUploadList} />
      <Stack.Screen name="JobCompletion" component={JobCompletionForm} />      
      <Stack.Screen name="selectInspector" component={SelectInspectorScreen} />      
      <Stack.Screen name="ChatScreen" component={ChatScreen} />
      <Stack.Screen name="JobCompletionSummary" component={JobCompletionSummary}/>
      <Stack.Screen name="CalendarScreen" component={JobsDayCalendar}/>
    </Stack.Navigator>
  );
}
