import React, {useContext} from 'react';
import {Text} from 'react-native-paper';
import {View} from 'react-native';

import NoMessagesIcon from '../../../../assets/SVG/NoMessagesIcon';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';
import {ThemeContext} from '../../../../shared/utils/theme/themeContext';
import {useSelector} from 'react-redux';

export default function EmptyChatList() {
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const componentStyles = useThemedStyles(createComponentStyles);
  const {container, logoContainer, title, subTitle} = componentStyles || {};

  return (
    <View style={container}>
      <View style={logoContainer}>
        <NoMessagesIcon />
      </View>

      <Text variant="ttCommonsProSemiBoldExtraLarge" style={title}>
        {translations?.noMessagesYet}
      </Text>
      <Text variant="ttCommonsProMediumNormal" style={subTitle}>
        {translations?.startChatWithInspector}
      </Text>
    </View>
  );
}
