import React, {useEffect, useState, useCallback} from 'react';
import {Animated, Pressable} from 'react-native';

import useThemedStyles from '../../utils/theme/useThemedStyles';
import createComponentStyles from './styles';
import {useTheme} from 'react-native-paper';

const WIDTH = 50;
const HEIGHT = 30;

export default function Switch({value = false, onValueChange = () => {}, disabled = false}) {
  const [animatedValue] = useState(new Animated.Value(value ? 1 : 0));

  const theme = useTheme();
  const componentStyles = useThemedStyles(createComponentStyles);
  const {pressable, opacityHalf, opacityFull, backgroundContainer, thumbContainer} = componentStyles || {};

  // Dynamic styles
  const thumbSize = HEIGHT - 4;
  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [2, WIDTH - thumbSize - 2],
  });

  // Background color interpolation
  const backgroundColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [theme?.colors?.gray13, theme?.colors?.primary],
  });

  // Scale animation for thumb
  const thumbScale = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0.9, 1],
  });

  // Update animation when value changes
  useEffect(() => {
    Animated.spring(animatedValue, {
      toValue: value ? 1 : 0,
      duration: 200,
      friction: 8,
      tension: 40,
      useNativeDriver: false,
    }).start();
  }, [value, animatedValue]);

  const handlePress = useCallback(() => {
    if (!disabled) {
      onValueChange(!value);
    }
  }, [disabled, onValueChange, value]);

  return (
    <Pressable onPress={handlePress} style={[pressable, disabled ? opacityHalf : opacityFull]} disabled={disabled}>
      <Animated.View style={[backgroundContainer, {backgroundColor}]}>
        <Animated.View
          style={[
            thumbContainer,
            {
              width: thumbSize,
              height: thumbSize,
              transform: [{translateX}, {scale: thumbScale}],
              backgroundColor: theme?.colors?.surface,
            },
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}
