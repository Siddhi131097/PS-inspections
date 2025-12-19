import {StyleSheet} from 'react-native';

const componentStyle = theme => {
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.dark ? theme.colors.blackColor : '#F5F5F5',
      paddingHorizontal: 10,
    },
    scrollArea: {
      paddingBottom: 80,
    },
    sectionTitle: {
      ...theme.fonts.ttCommonsProSemiMedium,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    description: {
      color: '#555',
      marginTop: 4,
    },
    contentWrapper: {
      margin: 16,
      marginBottom: 0,
    },
    note: {
      fontSize: 12,
      color: '#888',
      marginBottom: 16,
    },
    card: {
      backgroundColor: theme.dark ? theme.colors.surface : '#fff',
      borderRadius: 12,
      marginBottom: 16,
      elevation: 1,
      borderWidth: 1,
      borderColor: theme.colors.gray1,
      margin: 16,
      marginTop: 0,
    },
    title: {
      marginBottom: 12,
      borderBottomColor: theme.colors.gray1,
      borderBottomWidth: 1,
      padding: 10,
      color: theme.dark && theme.colors.whiteColor,
      ...theme.fonts.ttCommonsProBoldNormal
    },
    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginBottom: 12,
      alignItems: 'center',
      paddingHorizontal: 20,
      // gap:5,
      width: '100%',
    },
    actionButton: {
      paddingHorizontal: 10,
      paddingVertical: 10,
      flexGrow: 1,
      // width:'42%',
      gap: 5,
      borderRadius: 6,
      alignItems: 'center',
      marginHorizontal: 5,
      flexDirection: 'row',
      justifyContent: 'space-around',
    },
    upload: {
      backgroundColor: '#009FE3',
    },
    capture: {
      backgroundColor: '#00A950',
    },
    actionText: {
      color: theme.colors.whiteColor,
      fontWeight: 'bold',
    },
    imageRow: {
      flexDirection: 'row',
      justifyContent: 'flex-start',
      alignItems: 'center',
      padding: 10,
      gap: 5,
      paddingTop: 0,
    },
    image: {
      width: '100%',
      height: '100%',
      borderRadius: 6,
      resizeMode: 'cover',
    },
    moreBox: {
      flexBasis: '23%',
      aspectRatio: 1,
      borderRadius: 6,
      backgroundColor: '#E0E0E0',
      justifyContent: 'center',
      alignItems: 'center',
    },
    moreText: {
      fontWeight: '600',
    },
    footer: {
      position: 'absolute',
      bottom: 0,
      width: '100%',
      padding: 16,
    },
    submitButton: {
      backgroundColor: '#009F4D',
      borderRadius: 8,
    },
    image: {
      width: 80,
      height: 80,
      borderRadius: 6,
      objectFit: 'cover',
    },
    buttonWrap: {
      position: 'absolute',
      top: 4,
      right: 6,
      backgroundColor: theme.colors.whiteColor,
      borderRadius: 12,
      paddingHorizontal: 2,
      paddingVertical: 2,
    },
    buttonMain: {
      flexBasis: '23%',
      aspectRatio: 1, // keeps it square
      position: 'relative',
      borderRadius: 8,
      overflow: 'hidden',
    },
    mainContainer: {
      padding: 20,
      flex: 1,
      width: '100%',
    },
    textStyle: {
      fontSize: 18,
      marginBottom: 10,
    },
    flexBox: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-start',
      gap: 10,
    },
    imageWrap: {
      marginBottom: 10,
      width: '30%',
      height: 100,
      borderRadius: 8,
      position: 'relative',
    },
    imageStyle: {
      width: '100%',
      height: '100%',
      borderRadius: 8,
    },
    closeIconWrap: {
      position: 'absolute',
      top: 4,
      right: 4,
      backgroundColor: theme.colors.whiteColor,
      borderRadius: 12,
      padding: 2,
    },
    btnStyle: {
      marginTop: 20,
      borderRadius: 8,
    },
    btnLabel: {
      color: theme.colors.whiteColor,
      ...theme.fonts.ttCommonsProSemiMedium,
    },
    /* Modal picker styles */
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.45)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalCard: {
      width: '86%',
      backgroundColor: theme.colors.surface,
      borderRadius: 12,
      paddingVertical: 8,
      paddingHorizontal: 14,
      elevation: 6,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginVertical: 8,
    },
    modalTitle: {
      ...theme.fonts.ttCommonsProSemiMedium,
      fontSize: 16,
      color: theme.dark ? theme.colors.whiteColor : theme?.colors?.blackColor,
    },
    modalDivider: {
      height: 1,
      backgroundColor: theme.colors.border || '#e0e0e0',
      marginBottom: 6,
    },
    modalOption: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
    },
    modalOptionIcon: {
      width: 36,
      alignItems: 'center',
    },
    modalOptionText: {
      ...theme.fonts.ttCommonsProRegular,
      fontSize: 15,
      color: theme.dark ? theme.colors.whiteColor : theme?.colors?.blackColor,
    },
    modalCancel: {
      paddingVertical: 12,
      alignItems: 'center',
    },
    modalCancelText: {
      ...theme.fonts.ttCommonsProRegular,
      fontSize: 15,
      color: theme.colors.gray1,
    },
    captureText:{
      ...theme.fonts.ttCommonsProBoldNormal,
    },
    progressCard: {
      marginHorizontal: 20,
      // marginBottom: 16,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.gray1,
      backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
      position:'absolute',
      bottom: 10,
      zIndex: 99999,
      width:'92%'
    },
    progressHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    progressTitle: {
      ...theme.fonts.ttCommonsProSemiMedium,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    progressSubtitle: {
      ...theme.fonts.ttCommonsProRegular,
      color: theme.colors.gray2,
      fontSize: 12,
    },
    progressBarTrack: {
      height: 8,
      borderRadius: 8,
      backgroundColor: theme.colors.gray1,
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      borderRadius: 8,
      backgroundColor: '#00A950',
    },
    progressHint: {
      marginTop: 8,
      ...theme.fonts.ttCommonsProRegular,
      color: theme.colors.gray2,
      fontSize: 12,
    },
  });
  return styles;
};

export default componentStyle;
