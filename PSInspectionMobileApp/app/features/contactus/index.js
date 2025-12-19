import * as React from 'react';
import {useState} from 'react';
import {useSelector} from 'react-redux';
import {View, Linking, SafeAreaView, ScrollView} from 'react-native';
import {TextInput, Button, Card, Title, Paragraph, Divider, Text, useTheme} from 'react-native-paper';
import CommonAppBarHeader from '../../shared/commonComponents/commonAppBarHeader';
import useThemedStyles from '../../shared/utils/theme/useThemedStyles';
import mainStyle from './style';
import {useToast} from 'react-native-toast-notifications';
import {useSendEmailMutation} from '../../shared/api/authServices';
import {goBack} from '../../shared/utils/helper/navigationService';
import { SUPPORT_EMAIL } from '../../shared/config';
import useManualOfflineMode from '../../shared/hooks/useManualOfflineMode';
import useIsOffline from '../../shared/hooks/useIsOffline';
import { safeFirst } from '../../shared/utils/helper/safeArrayAccess';
import { ApolloError } from '@apollo/client';

export default function EnquiryScreen({navigation}) {
  const theme = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [requirements, setRequirements] = useState('');
  const styles = useThemedStyles(mainStyle);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const toast = useToast();
  const userDetails = useSelector(state => state.users.userDetails);
  
  const {isManualOffline} = useManualOfflineMode();
  const isCurrentUserNotInspector = userDetails?.roles !== 'inspector';
  const networkOffline = useIsOffline(isManualOffline);
  const isOfflineCheck = useIsOffline();
  const isOffline = isCurrentUserNotInspector ? isOfflineCheck : isManualOffline || networkOffline;

  const [sendEmail, {isLoading: loginLoading}] = useSendEmailMutation();

  const sendEmails = async (identifier, userEmail) => {
    let response = await sendEmail({
      email: userEmail,
      params: {
        name: name,
        query: requirements,
        email: email,
      },
      identifier: identifier,
    }).unwrap();
    return response;
  };

  const handleSubmit = async () => {
    if (isOffline) {
      toast.show('You are currently offline. Please reconnect to the internet to continue chat.', {
        type: 'warning',
        placement: 'top',
      });
      return;
    }
    try {
      if (!name || !email || !requirements) {
        toast.show('Please fill in all fields.', {type: 'warning', placement: 'top'});
        return;
      }

      await sendEmails('contact-us-admin', SUPPORT_EMAIL);
      await sendEmails('contact-us-user', safeFirst(userDetails?.emails)?.address);

      toast.show('Thank you! Your enquiry has been submitted.', {type: 'success', placement: 'top'});
      goBack();
    } catch (error) {
      // toast.show('Sorry, something went wrong. Please try again.', {type: 'danger', placement: 'top'});
      toast.show(
        error?.data?.errors?.[0]?.message ??
          error?.data?.message ??
          (error instanceof ApolloError ? error.message : 'An Error occurred'),
        {type: 'danger'},
      );
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.dark && theme.colors.blackColor }}>
      <CommonAppBarHeader title={translations?.contactUs} navigation={navigation} showShadow />
      <ScrollView
        contentContainerStyle={{flexGrow: 1}}
        keyboardShouldPersistTaps="always"
        showsVerticalScrollIndicator={false}>
        <View style={styles.innerMain}>
          {/* Enquiry Form */}
          <Card style={styles.formCard}>
            <Card.Content>
              <TextInput label="Name" value={name} mode="outlined" onChangeText={setName} style={styles.input} />
              <TextInput
                label="Email Address"
                value={email}
                mode="outlined"
                keyboardType="email-address"
                autoCapitalize="none"
                onChangeText={setEmail}
                style={styles.input}
              />
              <TextInput
                label="Your Queries"
                value={requirements}
                mode="outlined"
                multiline
                numberOfLines={4}
                onChangeText={setRequirements}
                style={styles.input}
              />
            </Card.Content>
          </Card>
          {/* Enquire Now Card */}
          <Card style={styles.infoCard}>
            <Card.Content>
              <Title style={styles.cardTitle}>{translations?.enquiryTitle}</Title>
              <Paragraph style={styles.cardSubtitle}>{translations?.enquiryText}</Paragraph>
              <Divider style={{marginVertical: 12}} />
              <View style={styles.row}>
                <View>
                  <Button
                    icon="phone"
                    uppercase={false}
                    labelStyle={styles.iconLabel}
                    onPress={() => Linking.openURL('tel:0403653192')}
                    style={{backgroundColor: 'transparent', marginLeft: -12}}>
                    <Text style={styles.contactText}>{translations?.callUs}</Text>
                  </Button>
                  <Text style={styles.cardValue} onPress={() => Linking.openURL('tel:0403653192')}>
                    {translations?.number}
                  </Text>
                </View>
                <View>
                  <Button
                    icon="email-outline"
                    uppercase={false}
                    labelStyle={styles.iconLabel}
                    onPress={() => Linking.openURL('mailto:info@psenergy.au')}
                    style={{backgroundColor: 'transparent', marginLeft: -12}}>
                    <Text style={styles.contactText}>{translations?.emailUs}</Text>
                  </Button>
                  <Text style={styles.cardValue} onPress={() => Linking.openURL('mailto:info@psenergy.au')}>
                    {translations?.emailId}
                  </Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        </View>
        <View style={styles.btnWrap}>
          <Button
            mode="contained"
            labelStyle={[{...theme.fonts.ttCommonsProSemiNormal},{color:theme.dark ? theme.colors.whiteColor : theme.colors.whiteColor}]}
            style={styles.button}
            onPress={handleSubmit}
            loading={loginLoading}>
            {translations?.submit ?? "Submit"}
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
