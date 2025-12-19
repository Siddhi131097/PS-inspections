import * as yup from 'yup';
import React, {useContext, useEffect, useState} from 'react';
import {View, Text, ScrollView, SafeAreaView} from 'react-native';
import {TextInput, useTheme} from 'react-native-paper';
import {useForm, Controller} from 'react-hook-form';
import {useToast} from 'react-native-toast-notifications';
import {yupResolver} from '@hookform/resolvers/yup';
import Header from '../../../shared/commonComponents/header';
import {ThemeContext} from '../../../shared/utils/theme/themeContext';
import createStyles from './styles';
import CustomButton from '../../../shared/commonComponents/customButton';
import {useResetPasswordMutation, useSetPasswordMutation} from '../../../shared/api/authServices';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CommonAppBarHeader from '../../../shared/commonComponents/commonAppBarHeader';
import Logo from '../../../assets/images/Logo.png';
import createCommonStyle from '../../../shared/commonStyles';
import {useSelector} from 'react-redux';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';

const SetPassword = ({navigation, route}) => {
  // ✅ Password Visibility State
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailId, setEmailId] = useState(null);

  const theme = useTheme();

  const {currentTheme} = useContext(ThemeContext);
  const componentStyles = useThemedStyles(createStyles);

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const {container, mainContainer, flex, header, subHeader, input, errorText, button, mt20} = componentStyles;

  const [setPassword, {isLoading: setPasswordLoading}] = useSetPasswordMutation();
  const [resetPassword, {isLoading: resetPasswordLoading}] = useResetPasswordMutation();

  const toast = useToast();
  const isResetPasswordScreen = route?.params === 'resetpassword';

  const commonStyles = createCommonStyle(currentTheme);
  const {logoSize} = commonStyles;

  // ✅ Validation Schema
  const schema = yup.object().shape({
    password: isResetPasswordScreen
      ? yup.string().required(translations?.oldPasswordRequiredError)
      : yup.string().min(6, translations?.passwordValidate).required(translations?.passwordRequired),
    confirmPassword: isResetPasswordScreen
      ? yup.string().min(6, translations?.passwordValidate).required(translations?.passwordRequired)
      : yup
          .string()
          .oneOf([yup.ref('password'), null], translations?.passwordMustMatchError)
          .required(translations?.confirmPasswordRequiredError),
  });

  const getEmailAddress = async () => {
    const email = await AsyncStorage.getItem('emailId');
    setEmailId(route?.params?.email ?? email); // set email state once
  };

  useEffect(() => {
    getEmailAddress();
  }, []);

  // ✅ React Hook Form
  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm({
    resolver: yupResolver(schema),
  });

  // ✅ Handle Password Update
  const onSubmit = async data => {
    try {
      if (!emailId) {
        toast.show(translations?.emailError, {type: 'danger'});
        return;
      }

      let response;
      if (isResetPasswordScreen) {
        response = await resetPassword({
          email: emailId,
          password: data.password,
          newpassword: data.confirmPassword,
        }).unwrap();
      } else {
        response = await setPassword({
          email: emailId,
          password: data.confirmPassword,
        }).unwrap();
      }

      if (response.status === 'ok') {
        toast.show(response.message, {type: 'success'});
        await AsyncStorage.clear();
        navigation.reset({
          index: 0,
          routes: [{name: 'Login'}],
        });
      }
    } catch (error) {
      toast.show(error?.data?.message || translations?.anErrorOccurred, {type: 'danger'});
    }
  };

  return (
    <SafeAreaView style={flex}>
      {isResetPasswordScreen && (
        <CommonAppBarHeader navigation={navigation} showShadow title={translations?.changePassword} />
      )}
      <ScrollView
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        style={container}
        contentContainerStyle={flex}>
        <View style={[flex, mainContainer]}>
          {!isResetPasswordScreen && <Header SvgImage={Logo} svgStyle={logoSize} />}
          <View style={[flex, !isResetPasswordScreen && mt20]}>
            {!isResetPasswordScreen && <Text style={header}>{translations?.setPassword}</Text>}
            <Text style={subHeader}>{translations?.setPasswordNote}</Text>

            {/* Password Input */}
            {/* <Text style={label}>{isResetPasswordScreen ? "Old Password" : translations.password}</Text> */}
            <Controller
              control={control}
              name="password"
              defaultValue=""
              render={({field: {onChange, value}}) => (
                <TextInput
                  label={isResetPasswordScreen ? translations?.oldPassword : translations?.enterYourNewPassword}
                  mode="outlined"
                  value={value}
                  onChangeText={onChange}
                  error={!!errors.password}
                  secureTextEntry={!showPassword}
                  style={input}
                  right={
                    <TextInput.Icon
                      icon={showPassword ? 'eye' : 'eye-off'}
                      onPress={() => setShowPassword(!showPassword)}
                      style={{backgroundColor: 'transparent'}}
                    />
                  }
                />
              )}
            />
            {errors.password && <Text style={errorText}>{errors.password.message}</Text>}

            {/* Confirm Password Input */}
            {/* <Text style={label}>{isResetPasswordScreen ? "New Password" : translations.confirmPassword}</Text> */}
            <Controller
              control={control}
              name="confirmPassword"
              defaultValue=""
              render={({field: {onChange, value}}) => (
                <TextInput
                  label={isResetPasswordScreen ? translations?.enterNewPassword : translations?.reEnterPassword}
                  mode="outlined"
                  value={value}
                  onChangeText={onChange}
                  error={!!errors.confirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  style={input}
                  right={
                    <TextInput.Icon
                      icon={showConfirmPassword ? 'eye' : 'eye-off'}
                      onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={{backgroundColor: 'transparent'}}
                    />
                  }
                />
              )}
            />
            {errors.confirmPassword && <Text style={errorText}>{errors.confirmPassword.message}</Text>}
          </View>
          <View>
            {/* Update Password Button */}
            <CustomButton
              title={isResetPasswordScreen ? translations?.changePassword : translations?.updatePassword}
              loading={setPasswordLoading || resetPasswordLoading}
              onPress={handleSubmit(onSubmit)}
              style={button}
              labelStyle={{...theme.fonts.ttCommonsProSemiBoldMedium}}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SetPassword;
