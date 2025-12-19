import React from 'react';
import {View, Animated, StyleSheet} from 'react-native';
import useAnimateShimmer from '../../../hooks/useAnimateShimmer';
import useThemedStyles from '../../../../../shared/utils/theme/useThemedStyles';

const CalendarHeaderSkeleton = () => {
  const shimmerStyle = useAnimateShimmer();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.headerTextSkeleton} />
        <View style={styles.iconSkeleton} />
      </View>
      <Animated.View style={[styles.shimmerOverlay, shimmerStyle]} />
    </View>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    container: {
      position: 'relative',
      overflow: 'hidden',
      paddingVertical: 10,
      paddingHorizontal: 15,
    },
    headerContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 5,
    },
    headerTextSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 20,
      width: 120,
      borderRadius: 4,
    },
    iconSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 20,
      width: 20,
      borderRadius: 10,
    },
    shimmerOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: theme.dark 
        ? 'rgba(255, 255, 255, 0.08)' 
        : 'rgba(255, 255, 255, 0.5)',
      borderRadius: 4,
    },
  });

export default CalendarHeaderSkeleton;

