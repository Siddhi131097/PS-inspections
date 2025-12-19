import React from 'react';
import {View, Animated, StyleSheet} from 'react-native';
import useAnimateShimmer from '../../../hooks/useAnimateShimmer';
import useThemedStyles from '../../../../../shared/utils/theme/useThemedStyles';

const CalendarGridSkeleton = () => {
  const shimmerStyle = useAnimateShimmer();
  const styles = useThemedStyles(createStyles);

  // Generate week day headers
  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  // Only show one week row for compact view (7 days)
  const days = Array.from({length: 7}, (_, i) => i);

  return (
    <View style={styles.container}>
      {/* Week day headers */}
      <View style={styles.weekDayContainer}>
        {weekDays.map((day, index) => (
          <View key={index} style={styles.weekDaySkeleton}>
            <View style={styles.weekDayTextSkeleton} />
          </View>
        ))}
      </View>

      {/* Calendar grid - only one week for compact view */}
      <View style={styles.gridContainer}>
        {days.map((day, index) => (
          <View key={index} style={styles.dayCellContainer}>
            <View style={styles.dayCellSkeleton} />
            {/* Some days have dots */}
            {index % 3 === 0 ? (
              <View style={styles.dotSkeleton} />
            ) : null}
          </View>
        ))}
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
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      paddingVertical: 8,
      paddingBottom: 12,
    },
    weekDayContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      paddingHorizontal: 10,
      marginBottom: 10,
    },
    weekDaySkeleton: {
      flex: 1,
      alignItems: 'center',
    },
    weekDayTextSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 14,
      width: 20,
      borderRadius: 3,
    },
    gridContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: 5,
    },
    dayCellContainer: {
      width: '14.28%',
      aspectRatio: 1,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    dayCellSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 36,
      width: 36,
      borderRadius: 18,
    },
    dotSkeleton: {
      position: 'absolute',
      bottom: 4,
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 4,
      width: 4,
      borderRadius: 2,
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

export default CalendarGridSkeleton;

