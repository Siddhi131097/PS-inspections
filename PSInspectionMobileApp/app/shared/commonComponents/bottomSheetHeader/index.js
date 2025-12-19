import React from 'react';
import {View} from 'react-native';
import {Divider, Text} from 'react-native-paper';

import useThemedStyles from '../../utils/theme/useThemedStyles';
import createComponentStyles from './styles';

export default function BottomSheetHeader({title, subText}) {
  const componentStyles = useThemedStyles(createComponentStyles);

  const {titleStyle, dividerStyle, subTextStyle, dividerContainer} = componentStyles || {};

  return (
    <>
      <Text style={titleStyle} variant="ttCommonsProMediumExtraLarge">
        {title}
      </Text>
      <View style={dividerContainer}>
        <Divider style={dividerStyle} />
      </View>
      <Text style={subTextStyle} variant="ttCommonsProRegularLarge">
        {subText}
      </Text>
    </>
  );
}
