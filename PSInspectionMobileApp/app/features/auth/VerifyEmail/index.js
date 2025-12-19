import React from 'react';
import {View, Text, TouchableOpacity} from 'react-native';
import createStyles from './styles';
import CustomButton from '../../../shared/commonComponents/customButton';
import {useSelector} from 'react-redux';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';

const EmailVerificationScreen = ({route, navigation}) => {
  // Example: Receiving email from previous screen via navigation params
  const email = route?.params?.email || 'user@example.com';

  const componentStyles = useThemedStyles(createStyles);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const {container, innerContainer, flex, title, description, boldText, emails, button, buttonText, registerText} =
    componentStyles;

  const handleResendEmail = () => {
    navigation.navigate('ForgotPassword');
    // Call API to resend verification email
  };

  return (
    <View style={container}>
      <View style={innerContainer}>
        <View style={flex}>
          <Text style={title}>{translations?.verifyEmail}</Text>
          <Text style={description}>{translations?.almostThereToVerify}</Text>
          <Text style={emails}>{email}</Text>
          <Text style={description}>
            {translations?.clickOnLink} <Text style={boldText}>{translations?.checkSpamFolder}</Text>
          </Text>
          <Text style={description}>{translations?.findTheEmail}</Text>
        </View>

        <View>
          {/* Resend Button */}
          <CustomButton
            title={translations?.resendVerificationEmail}
            onPress={handleResendEmail}
            style={button}
            labelStyle={buttonText}
          />

          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={registerText}>{translations?.backToLogin}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default EmailVerificationScreen;
