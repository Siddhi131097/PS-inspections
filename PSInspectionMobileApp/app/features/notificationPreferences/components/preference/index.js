import React from 'react';
import {View} from 'react-native';
import {Text, useTheme} from 'react-native-paper';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

import Switch from '../../../../shared/commonComponents/switch';
import {useSelector} from 'react-redux';

export default function Preference({preference, onToggle}) {
  const {title, description, status} = preference || {};
  const theme = useTheme();

  const colors = theme.dark ? theme.colors.whiteColor: theme.colors.blackColor;

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const componentStyles = useThemedStyles(createComponentStyles);
  const {container, textContainer} = componentStyles || {};

  return (
    <View style={container}>
      <View style={textContainer}>
        <Text variant="ttCommonsProMediumNormal" style={{ color: colors }}>{translations?.[title]}</Text>
        <Text variant="ttCommonsProLightSmall" style={{ color: colors }}>{translations?.[description]}</Text>
      </View>
      <Switch value={status} onValueChange={onToggle} />
    </View>
  );
}
