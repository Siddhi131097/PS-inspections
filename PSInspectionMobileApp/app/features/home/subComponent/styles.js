import {StyleSheet} from 'react-native';
import {height, width} from '../../../shared/constant';

const createJobStyles = theme => {
  const styles = StyleSheet.create({
    mainSection: {marginTop: 10, paddingHorizontal: 0, flex: 1},
    container: {
      flex: 1,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.background,
    },
    innerCard: {
      padding: 12,
    },
    accordionTitle: {
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      ...theme.fonts.ttCommonsProSemiBoldLarge,
    },
    timelineLine: {
      position: 'absolute',
      left: 12,
      top: 12,
      width: 2,
      height: 44,
    },
    card: {
      backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
      borderRadius: 10,
      marginBottom: 16,
      shadowColor: '#000000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 1,
      borderWidth: theme.dark ? 1:0,
      borderColor: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    sectionTitle: {
      marginBottom: 10,
      marginLeft: 5,
      color : theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      ...theme.fonts.ttCommonsProSemiBoldLarge,
    },
    addressField: {
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      ...theme.fonts.ttCommonsProRegularLarge,
    },
    timelineItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 12,
      marginHorizontal: 12,
      position: 'relative',
    },
    timelineContent: {
      marginLeft: 8,
    },
    timelineText: {
      ...theme.fonts.ttCommonsProSemiBoldSmall,
      color : theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    timelineDate: {
      ...theme.fonts.ttCommonsProRegularSmall,
      color: '#AEAEB2'
    },
    chipWrap: {
      gap: 3,
    },
    chipText: {
      ...theme.fonts.ttCommonsProMediumLarge,
      paddingLeft: 5,
      marginBottom: 5,
      color : theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    jobInfo: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 16,
      flexWrap: 'wrap',
    },
    chipCompleted: {
      backgroundColor: '#D1FAE5',
      color: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      borderRadius: 50,
      maxWidth: width * 0.3,
    },
    chipJobId: {
      backgroundColor: theme.dark ? theme.colors.blackColor : '#EDE9FE',
      maxWidth: width * 0.4,
      borderRadius: 50,
      borderWidth: theme.dark ? 1 : 0,
      borderColor: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    chipService: {
      backgroundColor: theme.dark ? theme.colors.blackColor :'#DBEAFE',
      // maxWidth: width * 0.4,
      borderRadius: 50,
      borderWidth: theme.dark ? 1 : 0,
      borderColor: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    datesContainer: {
      flexDirection: 'column',
      gap: 12,
      marginBottom: 15,
      borderRadius: 8,
    },
    dateItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    dateText: {
      color:theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      ...theme.fonts.ttCommonsProMediumLarge,
    },
    dateSubTitle: {
      ...theme.fonts.ttCommonsProRegularMedium,
      marginLeft: 5,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    description: {
      fontSize: 14,
      marginBottom: 10,
      lineHeight: 16,
    },
    inspectorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
    },
    avatar: {
      backgroundColor: '#28a745',
      marginRight: 10,
    },
    photoStyle: {
      width: width * 0.23,
      height: width * 0.23,
      marginRight: 21,
      borderRadius: 10,
      objectFit: 'cover',
    },
    sectionSubtitle: {
      ...theme.fonts.ttCommonsProSemiBoldNormal,
      marginBottom: 6,
      marginLeft: 5,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    description: {
      ...theme.fonts.ttCommonsProRegularMedium,
      lineHeight: 18,
      marginLeft: 5,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
    },
    mainInspector: {
      gap: 3,
    },
    mainNote: {gap: 24, paddingLeft: 5},
    containerMain: {
      flex: 1,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.background,
      paddingVertical: 20,
      marginBottom: 40,
    },
    header: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: 'bold',
    },
    doneText: {
      ...theme.fonts.ttCommonsProSemiBoldMedium,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.primary,
      marginRight: 23,
    },
    listContent: {
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    itemContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
    },
    nameText: {
      flex: 1,
      marginLeft: 12,
      fontSize: 16,
    },
    separator: {
      height: 1,
      backgroundColor: theme.dark ? theme.colors.blackColor : '#f0f0f0',
      marginVertical: 4,
    },
    marginRight: {
      marginRight: 20,
    },
    gapMain: {
      gap: 21,
    },
    backgroundTransparent: {
      backgroundColor: 'transparent',
    },
    gapSection: {
      gap: 0,
    },
    marginBottom0: {
      marginBottom: 0,
    },
    fontWeightBold: {
      fontWeight: 'bold',
    },
    noInspectorText: {
      ...theme.fonts.ttCommonsProSemiBoldMedium,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      marginRight: 23,
    },
    paddingExtra: {
      paddingHorizontal: 25,
      paddingVertical: 10,
    },
    mapMainSection: {
      height: 250,
      marginVertical: 10,
      borderRadius: 8,
      overflow: 'hidden',
    },
    mapToggleButton: {
      borderRadius: 8,
      borderColor: theme.colors.primary,
      justifyContent: 'center',
      height: 48,
    },
    mapToggleLabel: {
      ...theme.fonts.ttCommonsProMediumLarge,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.primary,
    },
    noText: {
      textAlign: 'center',
      marginVertical: 10,
    },
    bottomButton: {
      flexGrow:1,
      borderRadius: 10,
      borderColor: theme.colors.primary,
    },
    cardAssignInspector: {
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      borderWidth: theme.dark ? 1 : 0,
      borderColor: theme.dark ? theme.colors.whiteColor : theme.colors.whiteColor,
      borderRadius: 10,
      marginBottom: 5,
      padding: 12,
      // elevation: 2,
    },
    disabledCard: {
      opacity: 0.5,
      pointerEvents: 'none',
    },
    row: {
      flexDirection: 'row',
      flex: 1,
    },
    avatar: {
      backgroundColor: '#009F4D',
    },
    info: {
      flex: 1,
      gap: 10,
      // justifyContent:'space-between'
    },
    name: {
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      paddingLeft: 3,
      ...theme.fonts.ttCommonsProSemiBoldNormal,
    },
    bold: {
      fontWeight: 'bold',
    },
    ratingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
      marginLeft: 2,
    },
    ratingText: {
      marginLeft: 4,
      fontSize: 12,
      color: '#666',
    },
    distanceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
      marginLeft: 4,
    },
    distanceText: {
      fontSize: 12,
      color: '#666',
      marginLeft: 4,
    },
    statusColumn: {
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: 10,
      height: '100%',
    },
    statusRow: {
      padding: 5,
    },
    statusText: {
      fontSize: 12,
      marginLeft: 4,
      marginRight: 5,
    },
    searchInput: {
      marginBottom: 15,
      margin: 20,
      height: 35,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      padding: 0,
      ...theme.fonts.ttCommonsProMediumSmall,
    },
    bottomButtonData: {
      paddingHorizontal: 20,
      paddingVertical: 10,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      width: '100%',
      borderWidth: theme.dark ? 1 : 0,
      borderTopColor: theme.dark ? theme.colors.whiteColor : theme.colors.whiteColor
    },
    buttonWrapper: {
      paddingVertical: 10,
      paddingHorizontal: 20,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      flexDirection: 'row',
      justifyContent: 'space-around',
      gap: 10,
    },
    assignInspectorMain: {
      padding: 10,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      alignItems: 'center',
      flexDirection: 'row',
      gap: 10,
      paddingVertical: 10,
      paddingHorizontal: 20,
    },
    buttonWrap: {
      padding: 10,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor,
      alignItems: 'center',
      flexDirection: 'row',
      gap: 10,
      paddingVertical: 10,
      paddingHorizontal: 25,
    },
    assignInspectorBtn: {
      borderRadius: 10,
    },
    divider: {
      height: 1,
      color: theme.colors.gray1,
    },
    clearBtn: {
      borderRadius: 5,
      marginTop: 8,
    },
    commonBtn: {
      paddingHorizontal: 5,
      paddingRight: 40,
      paddingStart: 0,
    },
    commonBtnMain: {
      paddingHorizontal: 5,
      paddingVertical: 5,
      paddingRight: 20,
      gap: 10,
    },
    highlightBtn: {
      borderWidth: 1,
      borderColor: theme.colors.primary,
    },
    addressWrap: {
      flexDirection: 'row',
      gap: 5,
      alignItems: 'flex-start',
      paddingLeft: 0,
      marginBottom: 10,
      maxHeight: '10%',
    },
  });
  return styles;
};

export default createJobStyles;
