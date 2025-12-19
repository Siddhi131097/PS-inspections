import {useEffect, useRef} from 'react';
import {Animated, Dimensions} from 'react-native';

const {width: SCREEN_WIDTH} = Dimensions.get('window');

export default function useAnimateShimmer() {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [shimmerAnim]);

  const translateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-SCREEN_WIDTH * 1.5, SCREEN_WIDTH * 1.5],
  });

  const opacity = shimmerAnim.interpolate({
    inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
    outputRange: [0, 0.4, 0.7, 0.4, 0.1, 0],
  });

  const scaleX = shimmerAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.3, 1, 0.3],
  });

  const shimmerStyle = {
    transform: [{translateX}, {scaleX}],
    opacity,
  };

  return shimmerStyle;
}
