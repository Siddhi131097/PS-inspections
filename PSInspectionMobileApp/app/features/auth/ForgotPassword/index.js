import React, {useContext} from 'react';
import {View, Text, TouchableOpacity} from 'react-native';
import {TextInput, useTheme} from 'react-native-paper';
import branch from 'react-native-branch';
import NetInfo from '@react-native-community/netinfo';
import {useForm, Controller} from 'react-hook-form';
import * as yup from 'yup';
import {yupResolver} from '@hookform/resolvers/yup';
import Header from '../../../shared/commonComponents/header';
import EmailIcon from '../../../assets/SVG/EmailIcon';
import createStyles from './styles';
import {ThemeContext} from '../../../shared/utils/theme/themeContext';
import {useCheckUserMutation, useSendEmailMutation} from '../../../shared/api/authServices';
import CustomButton from '../../../shared/commonComponents/customButton';
import Logo from '../../../assets/images/Logo.png';
import createCommonStyle from '../../../shared/commonStyles';
import {useSelector} from 'react-redux';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import { useToast } from 'react-native-toast-notifications';
import { toTitleCase } from '../../../shared/utils/helper/function';

const ForgotPassword = ({navigation}) => {
  const {currentTheme} = useContext(ThemeContext);
  const componentStyles = useThemedStyles(createStyles);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const toast = useToast();
  
  const {container, innerContainer, header, subHeader, input, errorText, button, registerText, emailInputContainer} =
    componentStyles;
  const [sendEmail, {isLoading: loginLoading}] = useSendEmailMutation();
  const [checkUserExist, { isLoading: checkUserLoading }] =  useCheckUserMutation();
  
  const theme = useTheme();
  const schema = yup.object().shape({
    email: yup.string().email(translations?.enterValidEmail).required(translations?.emailRequired),
  });

  const commonStyles = createCommonStyle(currentTheme);
  const {logoSize} = commonStyles;

  // ✅ React Hook Form Setup
  const {
    control,
    handleSubmit,
    formState: {errors},
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
  });

  // ✅ Handle Reset Password
  const onSubmit = async data => {
    try {
      // Check network connectivity before attempting Branch URL generation
      const netState = await NetInfo.fetch();
      const isOnline = netState?.isConnected && (netState.isInternetReachable ?? true);
      
      if (!isOnline) {
        toast.show("No internet connection. Please check your network and try again.", { type: 'danger' });
        return;
      }

      let emailValue = data.email;
      let endPoint = `SetPassword/${emailValue}`;
      let url = null;

      try {
        let branchUniversalObject = await branch.createBranchUniversalObject(endPoint, {
          title: 'Set Password Url',
          contentDescription: 'You can set your password from this link.',
          contentMetadata: {
            customMetadata: {
              screen: 'SetPassword',
              value: emailValue,
            },
          },
        });

        let linkProperties = {
          feature: 'sharing',
          channel: 'facebook',
          campaign: 'content_campaign',
        };

        let controlParams = {
          // $desktop_url: 'https://www.psinspection/',
          // $fallback_url: 'https://www.psinspection/set-password', // fallback for browsers or unsupported devices

          // For development, use URI schemes (deep links)
          $android_deeplink_path: 'psinspection://set-password', // custom scheme for Android
          $ios_deeplink_path: 'psinspection://set-password', // custom scheme for iOS

          $ios_url: 'psinspection://set-password',
          $android_url: 'psinspection://set-password',

          custom: 'data',
        };
        const result = await branchUniversalObject.generateShortUrl(linkProperties, controlParams);
        url = result?.url;
      } catch (branchError) {
        console.error('Branch URL generation failed:', branchError);
        // Fallback: Use a direct deep link if Branch fails
        url = 'psinspection://set-password';
        toast.show("Unable to generate secure link. Using fallback method.", { type: 'warning' });
      }

      if (!url) {
        toast.show("Failed to generate password reset link. Please try again.", { type: 'danger' });
        return;
      }

      const userCheckResult = await checkUserExist({ email: data.email }).unwrap(); 
           
      let response = await sendEmail({
        email: data.email,
        params: {
          link: url,
          user : toTitleCase(userCheckResult.data.userProfile.firstName || userCheckResult.data.userProfile.name || 'User')
        },
        identifier: 'reset.password',
      }).unwrap();

      if (response.status === 'ok') {
        navigation.navigate('VerifyEmail', { email: data.email });
        setValue('email', '');
      }
    } catch (error) {
      toast.show("Email not found. Please enter a registered email address.", { type: 'danger' });
    }
  };

  return (
    <View style={container}>
      <View style={innerContainer}>
        <Header SvgImage={Logo} svgStyle={logoSize} />
        <View style={emailInputContainer}>
          <Text style={header}>{translations?.forgotPasswordTitle}</Text>
          <Text style={subHeader}>{translations?.instructionForgotPassword}</Text>

          {/* Email Input Field */}
          <Controller
            control={control}
            name="email"
            defaultValue=""
            render={({field: {onChange, value}}) => (
              <TextInput
                mode="outlined"
                label={translations?.emailAddress}
                value={value}
                onChangeText={onChange}
                error={!!errors.email}
                style={input}
                keyboardType="email-address"
                left={<TextInput.Icon icon={() => <EmailIcon style={{backgroundColor: 'transparent'}} color={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor}/>} />}
              />
            )}
          />
          {errors.email && <Text style={errorText}>{errors.email.message}</Text>}
        </View>
        <View>
          {/* Reset Password Button */}
          <View>
            <CustomButton
              title={translations?.sendResetLink}
              loading={loginLoading || checkUserLoading}
              onPress={handleSubmit(onSubmit)}
              style={button}
              labelStyle={{...theme.fonts.ttCommonsProSemiBoldMedium}}
            />
          </View>

          <TouchableOpacity
            onPress={() => {
              navigation.reset({
                index: 0,
                routes: [{name: 'Login'}],
              });
            }}>
            <Text style={registerText}>{translations?.backToLogin}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default ForgotPassword;
