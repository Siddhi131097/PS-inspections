import React, {useState, useEffect, useRef, useCallback} from 'react';
import {View, Text, TouchableOpacity} from 'react-native';
import {TextInput} from 'react-native-paper';
import {useForm} from 'react-hook-form';
import Header from '../../../shared/commonComponents/header';
import createStyles from './styles';
import CustomButton from '../../../shared/commonComponents/customButton';
import {useOtpVerificationMutation, useResendOtpMutation} from '../../../shared/api/authServices';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useToast} from 'react-native-toast-notifications';
import {useSelector} from 'react-redux';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import { SUPPORT_EMAIL } from '../../../shared/config';

const VerificationCode = ({navigation, route}) => {
  const email = route?.params?.email;

  const [timer, setTimer] = useState(30); // Countdown timer in seconds
  const [otp, setOtp] = useState(new Array(6).fill('')); // Store OTP digits
  const inputRefs = useRef([]);

  const componentStyles = useThemedStyles(createStyles);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const toast = useToast();
  const didSendRef = useRef(false);

  const [resendOtp, {isLoading: resendOtpLoading}] = useResendOtpMutation();
  const [otpVerification, {isLoading: otpVerificationLoading}] = useOtpVerificationMutation();
  const {
    innerContainer,
    container,
    inputField,
    header,
    subHeader,
    otpContainer,
    otpInput,
    timerText,
    resendText,
    verifyButton,
    helpText,
    disabled,
    buttonText,
  } = componentStyles;

  // Countdown timer logic
  useEffect(() => {
    if (timer === 0) return;

    const interval = setInterval(() => {
      setTimer(prev => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  // Resend OTP handler (wrapped in useCallback)
  const handleResendOtp = useCallback(async () => {
    try {
      await AsyncStorage.setItem('lastVisited', 'Verification');
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        toast.show(translations?.userNotFound || 'User ID not found', {type: 'danger'});
        return;
      }
      const payload = {userId};
      await resendOtp(payload).unwrap();
      toast.show(translations?.otpSentSuccessfully || 'OTP sent successfully', {type: 'success'});
    } catch (error) {
      toast.show(error?.data?.message || translations?.otpSendFailed || 'Failed to resend OTP', {type: 'danger'});
      throw error;
    }
  }, [resendOtp, toast, translations]);

  // Handle resend button press
  const handleResend = useCallback(async () => {
    if (resendOtpLoading) return; // Prevent multiple clicks while loading
    try {
      await handleResendOtp();
      setOtp(new Array(6).fill('')); // Clear OTP inputs after resend
      setTimer(30); // Reset timer only after resend success
      inputRefs.current[0]?.focus(); // Focus first input after resend
    } catch {
      // Error handled in handleResendOtp
    }
  }, [handleResendOtp, resendOtpLoading]);

  // OTP input change handler
  const handleOtpChange = useCallback(
    (index, value) => {
      if (value && isNaN(value)) return; // Only allow numbers

      const newOtp = [...otp];
      newOtp[index] = value.trim();

      setOtp(newOtp);

      if (value !== '' && index < otp.length - 1) {
        inputRefs.current[index + 1]?.focus();
      }

      if (value === '' && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    },
    [otp],
  );

  // OTP verification submit handler
  const {handleSubmit} = useForm();

  const onSubmit = useCallback(async () => {
    if (otp.some(digit => digit === '')) {
      toast.show(translations?.enterCompleteOtp || 'Please enter complete OTP', {type: 'warning'});
      return;
    }
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        toast.show(translations?.userNotFound || 'User ID not found', {type: 'danger'});
        return;
      }
      const enteredOtp = otp.join('');
      const payload = {
        userId,
        otp: Number(enteredOtp),
      };
      const response = await otpVerification(payload).unwrap();
      if (response.isSuccess) {
        toast.show(translations?.userVerifySuccessfully || 'User verified successfully', {type: 'success'});
        await AsyncStorage.setItem('isVisited', 'true');
        await AsyncStorage.setItem('notVerify', '');
        navigation.reset({
          index: 0,
          routes: [{name: 'Home'}],
        });
      }
    } catch (error) {
      toast.show(error?.data?.message || translations?.verificationFailed || 'OTP verification failed', {
        type: 'danger',
      });
    }
  }, [otp, otpVerification, navigation, toast, translations]);

  // Initial send OTP on mount
  useEffect(() => {
    if (!didSendRef.current) {
      handleResendOtp();
      didSendRef.current = true;
    }
  }, [handleResendOtp]);

  // Format timer to MM:SS
  const formatTimer = time => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes}:${seconds < 10 ? `0${seconds}` : seconds}`;
  };

  return (
    <View style={container}>
      <Header back={true} />
      <View style={innerContainer}>
        <View style={inputField}>
          <Text style={header}>{translations?.verificationCode}</Text>
          <Text style={subHeader}>
            {translations?.enterSixDigitCode} {email}
          </Text>

          {/* OTP Inputs */}
          <View style={otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                mode="outlined"
                value={digit}
                onChangeText={value => handleOtpChange(index, value)}
                maxLength={1}
                style={otpInput}
                keyboardType="numeric"
                ref={el => (inputRefs.current[index] = el)}
                id={`otp-${index}`}
                returnKeyType={index === otp.length - 1 ? 'done' : 'next'}
                onSubmitEditing={() => {
                  if (index < otp.length - 1) inputRefs.current[index + 1]?.focus();
                }}
                blurOnSubmit={index === otp.length - 1}
              />
            ))}
          </View>

          {/* Timer and Resend */}
          {timer > 0 ? (
            <Text style={timerText}>
              {translations?.retryOtp} {formatTimer(timer)}
            </Text>
          ) : (
            <TouchableOpacity onPress={handleResend} disabled={resendOtpLoading}>
              <Text style={[resendText, resendOtpLoading ? {opacity: 0.5} : {}]}>{translations?.resetOtp}</Text>
            </TouchableOpacity>
          )}
        </View>

        <View>
          {/* Verify Button */}
          <CustomButton
            title={translations?.verifyCode}
            onPress={handleSubmit(onSubmit)}
            loading={otpVerificationLoading || resendOtpLoading}
            disabled={otp.some(digit => digit === '')}
            style={otp.some(digit => digit === '') ? disabled : verifyButton}
            labelStyle={buttonText}
          />

          {/* Help Text */}
          <TouchableOpacity>
            <Text style={helpText}>{translations?.needHelp ?? "Need Help? Contact Support at"} {SUPPORT_EMAIL}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default VerificationCode;
