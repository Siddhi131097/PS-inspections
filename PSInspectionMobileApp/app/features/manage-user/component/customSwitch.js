import React, {useEffect, useRef} from 'react';
import {View, Text, TouchableWithoutFeedback, StyleSheet, Animated} from 'react-native';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';

const CustomStatusSwitch = ({value, onValueChange, children}) => {
  const isActive = value;
  const color = isActive ? '#0B9444' : '#C62828';

  const styles = useThemedStyles(mainStyle);

  const translateX = useRef(new Animated.Value(isActive ? 18 : 0)).current;

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: isActive ? 18 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isActive]);

  return (
    <TouchableWithoutFeedback onPress={onValueChange}>
      <View style={styles.wrapper}>
        {children}
        <View style={[styles.track, {backgroundColor: color}]}>
          <Animated.View style={[styles.thumb, {transform: [{translateX}]}]} />
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

const mainStyle = theme => {
  const styles = StyleSheet.create({
    wrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    track: {
      width: 42,
      height: 24,
      borderRadius: 20,
      justifyContent: 'center',
      padding: 3,
    },
    thumb: {
      width: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: theme.colors.whiteColor,
    },
  });

  return styles;
};

export default CustomStatusSwitch;
