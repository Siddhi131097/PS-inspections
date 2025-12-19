import React from 'react';
import {Animated, View} from 'react-native';

import useAnimateShimmer from '../../hooks/useAnimateShimmer';
import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

export default function AddressLoading() {
  const shimmerStyle = useAnimateShimmer();

  const componentStyles = useThemedStyles(createComponentStyles);
  const {flex1, gap10, loadingContainer, loadingPrimaryView, loadingSecondaryView, shimmerOverlay} =
    componentStyles || {};

  return (
    <View style={[flex1, gap10, loadingContainer]}>
      <View style={loadingPrimaryView} />
      <View style={loadingSecondaryView} />
      <Animated.View style={[shimmerOverlay, shimmerStyle]} />
    </View>
  );
}
