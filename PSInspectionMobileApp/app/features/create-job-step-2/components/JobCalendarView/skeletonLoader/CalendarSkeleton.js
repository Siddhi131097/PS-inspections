import React from 'react';
import {View, StyleSheet} from 'react-native';
import useThemedStyles from '../../../../../shared/utils/theme/useThemedStyles';
import CalendarHeaderSkeleton from './CalendarHeaderSkeleton';
import CalendarGridSkeleton from './CalendarGridSkeleton';

const CalendarSkeleton = () => {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <CalendarHeaderSkeleton />
      <CalendarGridSkeleton />
    </View>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    container: {
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      padding: 5
    },
  });

export default CalendarSkeleton;

