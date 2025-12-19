import React, { useState, useContext, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Modal,
} from 'react-native';
import { TextInput, useTheme } from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { ThemeContext } from '../../../shared/utils/theme/themeContext';
import EmailIcon from '../../../assets/SVG/EmailIcon';
import PasswordIcon from '../../../assets/SVG/PasswordIcon';
import Header from '../../../shared/commonComponents/header';
import Logo from '../../../assets/images/Logo.png';
import CustomButton from '../../../shared/commonComponents/customButton';
import createStyles from './styles';
import createCommonStyle from '../../../shared/commonStyles';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import {
  useGenerateUserTokenMutation,
  useLoginUserMutation,
  useSetDeviceIdMutation,
} from '../../../shared/api/authServices';
import { useAuthenticateInspectorMutation } from '../../../shared/api/simproServices';
import AllGraphqlConstant from '../../../shared/graphQl/allGraphQlConstants';
import Client from '../../../shared/graphQl/apolloClient';
import { useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useToast } from 'react-native-toast-notifications';
import { OneSignal } from 'react-native-onesignal';
import { ShadowBox } from 'react-native-neomorph-shadows';
import { useMutation } from '@apollo/client';
import { fetchSimproToken } from '../../../shared/utils/helper/function';
import { SUPPORT_EMAIL } from '../../../shared/config';
import ensureOneSignalInitialized from '../../../shared/utils/helper/initializeOneSignal';
import {safeFirst} from '../../../shared/utils/helper/safeArrayAccess';

const LoginScreen = ({ navigation }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showSuspendedModal, setShowSuspendedModal] = useState(false);
  const [isCustomer, setIsCustomer] = useState(true);
  const [loading, setLoading] = useState(false);

  const { currentTheme } = useContext(ThemeContext);
  const componentStyles = useThemedStyles(createStyles);
  const commonStyles = createCommonStyle(currentTheme);
  const theme = useTheme();
  const toast = useToast();

  const { rawTranslations, appLanguage } = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const [loginUser, { isLoading: loginLoading }] = useLoginUserMutation();
  const [generateUserToken, { isLoading: tokenLoader }] = useGenerateUserTokenMutation();
  const [setDeviceId, { isLoading: deviceIdLoading }] = useSetDeviceIdMutation();
  const [authenticateInspector] = useAuthenticateInspectorMutation();
  const [updateUserMutation, { loading: updateUserMutationLoading }] = useMutation(AllGraphqlConstant.UPDATE_USER);

  const isLoading = [loginLoading, deviceIdLoading, tokenLoader, loading, updateUserMutationLoading].some(Boolean);

  const schema = yup.object().shape({
    password: yup
      .string()
      .min(6, translations?.passwordValidate)
      .required(translations?.passwordRequired),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) });

  useEffect(() => {
    ensureOneSignalInitialized();
    AsyncStorage.setItem('lastVisited', 'Login');
  }, []);

  const generateDeviceId = async data => {
    try {
      ensureOneSignalInitialized();
      const deviceId = await OneSignal.User.getOnesignalId();
      await setDeviceId({ userId: data?.message?.userId, deviceId }).unwrap();
    } catch (error) {
      throw error
    }
  };

  const getData = async data => {
    try {
      const res = await Client.query({
        query: AllGraphqlConstant.GET_USER_PROFILE,
        variables: { id: data?.message?.userId },
      });
      const user = res?.data?.getusers?.users;
      const customerParentId = user?.profile?.parentCustomerId;
      const firstEmail = safeFirst(user?.emails);
      const email = firstEmail?.address;
      const isVerified = firstEmail?.verified;
      const isSuspended = user?.profile?.status === 'suspended' || user?.profile?.status === 'Suspended' || user?.profile?.status === 'deleted' || user?.profile?.status === 'Deleted';
      await updateUserMutation({
        variables: {
          id: data?.message?.userId, updates: {
            profile_UPDATE: {
              isOnline: true
            }
          }
        }
      })      

      if (customerParentId) {
        // await AsyncStorage.multiSet([
        //   ['userId', customerParentId],
        //   ['emailId', user?.emails?.[0]?.email],
        //   ['customerStaffId', user?._id],
        // ]);
        navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
        return;
      }
      if (isVerified && customerParentId === null) {

        if (isSuspended) return setShowSuspendedModal(true);
        await AsyncStorage.setItem('isVisited', 'true');
        await AsyncStorage.setItem('notVerify', '');
        navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
      } else {
        await AsyncStorage.setItem('notVerify', 'true');
        toast.show(translations?.completeYourVerification, { type: 'warning' });
        navigation.navigate('Verification', { email });
      }
    } catch (error) {
      throw error
    }
  };

  const handleAuthInspector = async (username, password) => {
    try {
      setLoading(true);
      const { authClientId, authClientSecret, oauthUrl } = await fetchSimproToken();
      const body = {
        grant_type: 'password',
        client_id: authClientId,
        client_secret: authClientSecret,
        username: username?.toLowerCase(),
        password,
      };
      const tokenRes = await authenticateInspector({ body, oauthUrl }).unwrap();
      const data = await generateUserToken({ externalUsername: body.username?.toLowerCase() }).unwrap();

      generateDeviceId(data);
      await AsyncStorage.multiSet([
        ['userToken', data?.message?.token],
        ['userId', data?.message?.userId],
      ]);
      getData(data);
    } catch (error) {
      const firstError = safeFirst(error?.data?.errors);
      toast.show(error?.data?.error_description ?? firstError?.message ?? translations?.loginError, { type: 'danger' });
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async formData => {
    const { email, password } = formData;
    setLoading(true);
    
    if (!isCustomer) return handleAuthInspector(email, password);

    try {
      const data = await loginUser({ email, password }).unwrap();

      if (data?.status === 'ok') {
        generateDeviceId(data);
        await AsyncStorage.multiSet([
          ['userToken', data?.message?.token],
          ['userId', data?.message?.userId],
          ['emailId', email],
        ]);
        getData(data);
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      toast.show(error?.data?.message ?? translations?.loginError, { type: 'danger' });
    } finally {
      setLoading(false);
    }
  };

  const styles = componentStyles;
  const {
    container,
    header,
    input,
    errorText,
    forgotText,
    loginButton,
    helpText,
    registerText,
    buttonText,
    scrollViewStyle,
    flex1,
    flexContainer,
    socialMain,
    shadowContainer,
    toggleContainer,
    toggleButton,
    activeToggle,
    activeText,
    inactiveText,
    shadowBoxStyle,
    mainContainer,
    innerContainer,
    modalText,
    subContent,
    closeBtn,
  } = styles;

  return (
    <>
      <View style={container}>
        <StatusBar barStyle="dark-content" backgroundColor={theme.colors.whiteColor} />
        <Header SvgImage={Logo} svgStyle={commonStyles.logoSize} />

        <View style={shadowContainer}>
          <ShadowBox inner useSvg style={shadowBoxStyle} />
          <View style={toggleContainer}>
            <TouchableOpacity style={[toggleButton, !isCustomer && activeToggle]} onPress={() => setIsCustomer(false)}>
              <Text style={!isCustomer ? activeText : inactiveText}>{translations?.inspector ?? "Inspector"}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[toggleButton, isCustomer && activeToggle]} onPress={() => setIsCustomer(true)}>
              <Text style={isCustomer ? activeText : inactiveText}>{translations?.customer ?? "Customer"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          contentContainerStyle={scrollViewStyle}>
          <View style={flexContainer}>
            <View style={flex1}>
              <Text style={header}>{translations?.logIn ?? "Login"}</Text>

              <Controller
                control={control}
                name="email"
                defaultValue=""
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    label={`${!isCustomer ? translations?.userName ?? "Username" : translations?.email ?? "Email"}*`}
                    mode="outlined"
                    value={value}
                    onChangeText={onChange}
                    autoCapitalize="none"
                    error={!!errors.email}
                    style={input}
                    keyboardType="email-address"
                    left={
                      <TextInput.Icon
                        icon={() => (
                          <EmailIcon
                            style={{ backgroundColor: 'transparent' }}
                            color={theme.dark ? theme.colors.whiteColor : '#333'}
                          />
                        )}
                      />
                    }
                  />
                )}
              />
              {errors.email && <Text style={errorText}>{errors.email.message}</Text>}

              <Controller
                control={control}
                name="password"
                defaultValue=""
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    label={`${translations?.password ?? "Password"}*`}
                    mode="outlined"
                    value={value}
                    onChangeText={onChange}
                    error={!!errors.password}
                    style={input}
                    secureTextEntry={!showPassword}
                    left={
                      <TextInput.Icon
                        icon={() => (
                          <PasswordIcon
                            style={{ backgroundColor: 'transparent' }}
                            color={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor}
                          />
                        )}
                      />
                    }
                    right={
                      <TextInput.Icon
                        icon={showPassword ? 'eye' : 'eye-off'}
                        onPress={() => setShowPassword(!showPassword)}
                      />
                    }
                  />
                )}
              />
              {errors.password && <Text style={errorText}>{errors.password.message}</Text>}

              {isCustomer && (
                <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
                  <Text style={forgotText}>{translations?.forgotPassword ?? "Forgot Password?"}</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={socialMain}>
              <CustomButton
                title={translations?.logIn ?? "Log In"}
                loading={isLoading}
                onPress={handleSubmit(onSubmit)}
                style={loginButton}
                labelStyle={buttonText}
              />
              <Text style={helpText}>{translations?.needHelp ?? "Need Help? Contact Support at"} {SUPPORT_EMAIL}</Text>
            </View>
          </View>
        </ScrollView>
      </View>

      <Modal
        visible={showSuspendedModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowSuspendedModal(false)}>
        <View style={mainContainer}>
          <View style={innerContainer}>
            <Text style={modalText}>{translations?.accountSuspended}</Text>
            <Text style={subContent}>{translations?.contactSupport}</Text>
            <CustomButton
              title={translations?.close || 'Close'}
              onPress={() => setShowSuspendedModal(false)}
              style={closeBtn}
              labelStyle={closeBtn}
              contentStyle={{ height: 40 }}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

export default LoginScreen;
