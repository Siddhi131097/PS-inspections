import React from 'react';
import {StyleSheet, View} from 'react-native';
import {ActivityIndicator, useTheme} from 'react-native-paper';

export default function LoadingScreen({color}) {
  const theme = useTheme();
  const spinnerColor = theme.dark ? theme.colors.whiteColor : theme.colors.blackColor;
  return (
    <View
      style={[
        componentStyles.loaderContainer,
        { backgroundColor: theme.dark && theme.colors.surface },
      ]}>
      <ActivityIndicator size="small" color={spinnerColor ?? color} />
    </View>
  );
}

const componentStyles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
  },
});
