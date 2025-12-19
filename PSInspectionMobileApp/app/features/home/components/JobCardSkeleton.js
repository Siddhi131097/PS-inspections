import React from 'react';
import {View, Animated, StyleSheet} from 'react-native';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import useAnimateShimmer from '../../create-job-step-2/hooks/useAnimateShimmer';

const JobCardSkeleton = () => {
  const shimmerStyle = useAnimateShimmer();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <View style={styles.cardContainer}>
        {/* Job Title */}
        <View style={styles.titleSkeleton} />

        {/* Date row */}
        <View style={styles.dateRow}>
          <View style={styles.calendarIconSkeleton} />
          <View style={styles.dateTextSkeleton} />
        </View>

        {/* Work order rows (if applicable) */}
        <View style={styles.infoRow}>
          <View style={styles.infoLabelSkeleton} />
          <View style={styles.infoValueSkeleton} />
        </View>
        <View style={styles.infoRow}>
          <View style={styles.infoLabelSkeleton2} />
          <View style={styles.infoValueSkeleton2} />
        </View>
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Inspector section */}
      <View style={styles.inspectorSection}>
        <View style={styles.inspectorHeaderRow}>
          <View style={styles.editIconSkeleton} />
          <View style={styles.inspectorTitleSkeleton} />
        </View>
        <View style={styles.assignInspectorSkeleton} />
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
      marginBottom: 10,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme?.colors?.gray2 || '#E0E0E0',
    },
    cardContainer: {
      backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
      borderRadius: 8,
      padding: 15,
    },
    titleSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 30,
      width: '70%',
      borderRadius: 4,
      marginBottom: 10,
    },
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    calendarIconSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 16,
      width: 16,
      borderRadius: 4,
      marginRight: 8,
    },
    dateTextSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 14,
      width: '60%',
      borderRadius: 4,
    },
    infoRow: {
      flexDirection: 'row',
      marginBottom: 5,
      alignItems: 'center',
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
    infoLabelSkeleton2: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 14,
      width: '40%',
      borderRadius: 4,
    },
    infoValueSkeleton2: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 14,
      width: '25%',
      borderRadius: 4,
      marginLeft: 8,
    },
    bottomRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 8,
    },
    statusChipSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 24,
      width: 80,
      borderRadius: 12,
    },
    distanceRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    markerIconSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 16,
      width: 16,
      borderRadius: 8,
      marginRight: 6,
    },
    distanceTextSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 14,
      width: 60,
      borderRadius: 4,
    },
    divider: {
      height: 1,
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      marginVertical: 12,
      marginHorizontal: 10,
    },
    inspectorSection: {
      paddingTop: 8,
      paddingHorizontal: 10,
      paddingBottom: 10,
    },
    inspectorHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 10,
    },
    inspectorTitleSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 16,
      width: '40%',
      borderRadius: 4,
    },
    editIconSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 20,
      width: 20,
      borderRadius: 10,
    },
    assignInspectorSkeleton: {
      backgroundColor: theme?.colors?.gray2 || '#E0E0E0',
      height: 40,
      width: '60%',
      borderRadius: 8,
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

