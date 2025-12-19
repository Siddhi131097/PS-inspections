import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import BottomTabs from '../bottomNavigation/bottomTab';
import SignUpForm from '../../features/auth/Signup';
import VerificationCode from '../../features/auth/Verification';
import LoginScreen from '../../features/auth/Login';
import ForgotPassword from '../../features/auth/ForgotPassword';
import EmailVerificationScreen from '../../features/auth/VerifyEmail';
import SetPassword from '../../features/auth/SetPassword';
import MapScreen from '../../features/map';
import DocumentSelectionScreen from '../../features/inspector-document-selection';
import EditAddressUserProfile from '../../features/edit-address-user-profile';
import ChatScreen from '../../features/chat';
import JobCompletionSummary from '../../shared/commonComponents/jobCompletionSummary';

const COMMON_SCREEN_OPTIONS = {
  headerShown: false,
  title: '',
};

const Stack = createNativeStackNavigator();

const MainNavigation = ({currentScreen}) => {
  return (
    <Stack.Navigator
      initialRouteName={currentScreen ?? 'Login'}
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        presentation: 'card',
      }}>
      <Stack.Screen name="Home" component={BottomTabs} options={COMMON_SCREEN_OPTIONS} />
      <Stack.Screen name="Login" component={LoginScreen} options={COMMON_SCREEN_OPTIONS} />
      <Stack.Screen name="Signup" component={SignUpForm} options={COMMON_SCREEN_OPTIONS} />
      <Stack.Screen name="Verification" component={VerificationCode} options={COMMON_SCREEN_OPTIONS} />
      <Stack.Screen name="ForgotPassword" component={ForgotPassword} options={COMMON_SCREEN_OPTIONS} />
      <Stack.Screen name="SetPassword" component={SetPassword} options={COMMON_SCREEN_OPTIONS} />
      <Stack.Screen name="VerifyEmail" component={EmailVerificationScreen} options={COMMON_SCREEN_OPTIONS} />
      <Stack.Screen name="MapScreen" component={MapScreen} options={COMMON_SCREEN_OPTIONS} />
      <Stack.Screen name="DocumentSelection" component={DocumentSelectionScreen} options={COMMON_SCREEN_OPTIONS} />
      <Stack.Screen name="EditAddressUserProfile" component={EditAddressUserProfile} options={COMMON_SCREEN_OPTIONS}/>
      <Stack.Screen name="ChatScreen" component={ChatScreen} options={COMMON_SCREEN_OPTIONS}/>
      <Stack.Screen name="JobCompletionSummary" component={JobCompletionSummary} options={COMMON_SCREEN_OPTIONS}/>
    </Stack.Navigator>
  );
};

export default MainNavigation;
