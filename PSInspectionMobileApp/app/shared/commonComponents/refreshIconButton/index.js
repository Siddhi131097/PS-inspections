import React, {useRef, useEffect} from 'react';
import {TouchableOpacity, Animated, Easing} from 'react-native';
import RefreshIcon from '../../../assets/images/refresh.png';

const RefreshIconButton = ({
  onPress,
  refreshing = false,
  size = 24,
  tintColor,
  disabled = false,
  activeOpacity = 0.8,
  style,
  containerStyle,
}) => {
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (refreshing) {
      // Start rotation
      rotateAnim.setValue(0);
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    } else {
      // Stop rotation
      rotateAnim.stopAnimation();
      rotateAnim.setValue(0);
    }
  }, [refreshing, rotateAnim]);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={activeOpacity}
      disabled={disabled || refreshing}
      style={containerStyle}>
      <Animated.Image
        source={RefreshIcon}
        style={[
          {
            width: size,
            height: size,
            tintColor: tintColor,
            transform: [
              {
                rotate: rotateAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg'],
                }),
              },
            ],
          },
          style,
        ]}
      />
    </TouchableOpacity>
  );
};

export default RefreshIconButton;

