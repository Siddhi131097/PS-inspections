import React from 'react';
import {SafeAreaView, ScrollView, View} from 'react-native';

import useThemedStyles from '../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

import EditProfileForm from './components/form';
import CommonAppBarHeader from '../../shared/commonComponents/commonAppBarHeader';
import {useSelector} from 'react-redux';

export default function EditProfile({navigation}) {
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const userDetails = useSelector(state => state.users.userDetails);
  const isCurrentUserInspector = userDetails?.roles === 'inspector';

  const componentStyles = useThemedStyles(createComponentStyles);
  const {flex1, mainWrapper, container} = componentStyles || {};

  return (
    <SafeAreaView style={flex1}>
      <View style={mainWrapper}>
        {/* Screen Header */}

        {!isCurrentUserInspector && (
          <CommonAppBarHeader
            title={translations?.editProfile}
            callback={() => {
              navigation.reset({
                index: 0,
                routes: [{name: 'Account'}],
              });
            }}
            showShadow
          />
        )}
        {/* Container */}
        <ScrollView contentContainerStyle={flex1} showsVerticalScrollIndicator={false}>
          <View>
            {/* Edit Profile Form */}
            <EditProfileForm navigation={navigation} />
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
