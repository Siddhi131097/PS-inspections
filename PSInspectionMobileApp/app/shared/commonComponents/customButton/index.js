import React from 'react';
import {ActivityIndicator} from 'react-native';
import {Button} from 'react-native-paper';

const CustomButton = ({
  title,
  icon,
  onPress,
  loading = false,
  disabled = false,
  mode = 'contained',
  color = 'blue',
  textColor = 'white',
  style,
  labelStyle,
  contentStyle
}) => {
  return (
    <Button
      mode={mode}
      onPress={onPress}
      icon={icon}
      disabled={loading || disabled} // Disable if loading
      style={[{backgroundColor: color, borderRadius: 8}, style]}
      labelStyle={[{color: textColor}, labelStyle]}
      contentStyle={[{ height: 50 }, contentStyle]}
      compact={true}>
      {loading ? <ActivityIndicator size="small" color={textColor} /> : title}
    </Button>
  );
};

export default CustomButton;
