import React from 'react';
import {Animated, View} from 'react-native';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';
import useAnimateShimmer from '../../hooks/useAnimateShimmer';

export default function ButtonLoading() {
  const shimmerStyle = useAnimateShimmer();

  const componentStyles = useThemedStyles(createComponentStyles);
  const {loadingContainer, loadingView, shimmerOverlay} = componentStyles;

  return (
    <View style={[loadingContainer]}>
      <View style={[loadingView]} />
      <Animated.View style={[shimmerOverlay, shimmerStyle]} />
    </View>
  );
}
