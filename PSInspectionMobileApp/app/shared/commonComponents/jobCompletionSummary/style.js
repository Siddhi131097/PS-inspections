import {StyleSheet} from 'react-native';

const mainStyle = theme => {
  const styles = StyleSheet.create({
    container: {
      padding: 16,
      backgroundColor: theme.dark && theme.colors.blackColor ,
    },
    card: {
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      borderWidth: theme.dark ? 1 : 0,
      borderColor: theme.dark ? theme.colors.whiteColor : theme.colors.whiteColor,
    },
    labelSmall: {
      ...theme.fonts.ttCommonsProRegularMedium,
      lineHeight: 18,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    jobTitle: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      marginBottom: 12,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    jobId: {
      ...theme.fonts.ttCommonsProRegularMedium,
      backgroundColor: '#F1E6FF',
      color: '#6A0DAD',
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 10,
      marginTop: 4,
      marginBottom: 8,
      alignSelf: 'flex-start',
    },
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 8,
      flexWrap:'wrap',
      gap: 10
    },
    dateBox: {
      gap: 4,
      marginLeft: 5,
    },
    dateText: {
      ...theme.fonts.ttCommonsProRegularMedium,
      color: 'rgba(51, 51, 51, 1)',
    },
    sectionTitle: {
      ...theme.fonts.ttCommonsProSemiBoldLarge,
      marginBottom: 24,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    specItem: {
      marginBottom: 8,
      gap: 10,
    },
    specLabel: {
      ...theme.fonts.ttCommonsProMediumNormal,
      lineHeight: 20,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,

    },
    specValue: {
      ...theme.fonts.ttCommonsProRegularMedium,
      textTransform: 'capitalize',
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    photoContainer: {
      borderWidth: 1,
      borderColor: '#E0E0E0',
      borderRadius: 10,
      padding: 8,
      backgroundColor: '#FAFAFA',
    },
    noPhotoText: {
      textAlign: 'center',
      color: '#999',
      paddingVertical: 20,
      color: theme.dark ? theme.colors.whiteColor : "#999",
    },
    photoCategory: {
      ...theme.fonts.ttCommonsProMediumLarge,
      padding: 10,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    photoBox: {
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: '#E0E0E0',
      // padding: 10,
      marginBottom: 20,
    },
    overlayText: {
      color: theme.colors.whiteColor,
      fontWeight: '600',
      fontSize: 14,
    },
    photoRow: {
      flexDirection: 'row',
      justifyContent: 'flex-start',
      gap: 5,
      padding: 10,
    },

    thumbnailWrapper: {
      width: '23%',
      aspectRatio: 1,
      borderRadius: 8,
      overflow: 'hidden',
      position: 'relative',
    },

    photoThumbnail: {
      width: '100%',
      height: '100%',
      borderRadius: 8,
      resizeMode: 'cover',
    },
    overlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 8,
    },
    flex1: {
      flex: 1,
    },
    iconMain: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    spacing: {
      marginLeft: 5,
    },
    iconLabel: {
      ...theme.fonts.ttCommonsProMediumLarge,
      marginBottom: 2,
      color: theme.dark ? theme.colors.whiteColor : "#666",
    },
    iconValue: {
      ...theme.fonts.ttCommonsProSemiBoldMedium,
      color: theme.dark && theme.colors.whiteColor
    },
    videoThumbnailContainer: {
      width: '100%',
      height: '100%',
      backgroundColor: theme.dark ? '#1a1a1a' : '#e0e0e0',
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 8,
    },
    playButtonOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 8,
    },
    playButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    playIcon: {
      color: theme.colors.whiteColor,
      fontSize: 16,
      marginLeft: 3,
    },
  });
  return styles;
};
export default mainStyle;
