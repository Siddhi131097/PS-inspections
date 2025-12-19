import React from 'react';
import {View, Animated, StyleSheet} from 'react-native';
import useThemedStyles from '../../../../../shared/utils/theme/useThemedStyles';
import useAnimateShimmer from '../../../hooks/useAnimateShimmer';

const JobCardSkeleton = () => {
  const shimmerStyle = useAnimateShimmer();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <View style={styles.cardContainer}>
        {/* Title row */}
        <View style={styles.titleRow}>
          <View style={styles.titleSkeleton} />
          <View style={styles.statusDotSkeleton} />
        </View>

        {/* Address row */}
        <View style={styles.addressRow}>
          <View style={styles.addressSkeleton} />
        </View>

        {/* Date/time row */}
        <View style={styles.dateRow}>
          <View style={styles.calendarIconSkeleton} />
          <View style={styles.dateTextContainer}>
            <View style={styles.dateLabelSkeleton} />
            <View style={styles.timeSkeleton} />
          </View>
        </View>

        {/* Work order row (if applicable) */}
        <View style={styles.infoRow}>
          <View style={styles.infoLabelSkeleton} />
          <View style={styles.infoValueSkeleton} />
        </View>

        {/* Bottom row */}
        <View style={styles.bottomRow}>
          <View style={styles.distanceSkeleton} />
          <View style={styles.statusChipSkeleton} />
        </View>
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
      marginTop: 10,
      borderRadius: 8,
    },
    cardContainer: {
      backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
      borderRadius: 8,
      padding: 15,
      borderWidth: 1,
      borderColor: theme?.colors?.gray2 || '#E0E0E0',
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    titleSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 18,
      width: '70%',
      borderRadius: 4,
    },
    statusDotSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 15,
      width: 15,
      borderRadius: 7.5,
      marginLeft: 8,
    },
    addressRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    addressSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 14,
      width: '75%',
      borderRadius: 4,
    },
    iconSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 24,
      width: 24,
      borderRadius: 12,
    },
    dateRow: {
      flexDirection: 'row',
      marginBottom: 10,
      alignItems: 'flex-start',
    },
    calendarIconSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 20,
      width: 20,
      borderRadius: 4,
    },
    dateTextContainer: {
      flex: 1,
      marginLeft: 8,
      gap: 4,
    },
    dateLabelSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 14,
      width: '60%',
      borderRadius: 4,
      marginBottom: 4,
    },
    timeSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 14,
      width: '40%',
      borderRadius: 4,
    },
    infoRow: {
      flexDirection: 'row',
      marginBottom: 5,
    },
    infoLabelSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 14,
      width: '35%',
      borderRadius: 4,
    },
    infoValueSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 14,
      width: '30%',
      borderRadius: 4,
      marginLeft: 8,
    },
    bottomRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 8,
    },
    distanceSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 14,
      width: '40%',
      borderRadius: 4,
    },
    statusChipSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 24,
      width: 80,
      borderRadius: 12,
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

export default JobCardSkeleton;

