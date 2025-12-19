import {StyleSheet} from 'react-native';
import {width} from '../../shared/constant';

const createStyles = theme => {
  const styles = StyleSheet.create({
    flex1: {
      flex: 1,
    },
    logoWrap: {
      paddingHorizontal: 20,
      shadowColor: '#000003',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 1,
    },
    containerMain: {
      padding: 11,
      paddingTop: 22,
      paddingBottom: 0,
      backgroundColor: theme.dark ? theme.colors.blackColor : '#F3F4F6',
      paddingHorizontal: 15,
      flex: 1,
    },
    filterContainer: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 20,
      paddingHorizontal: 5
      // justifyContent:'center',
      // width: '100%'
    },
    filterButton: {
      paddingVertical: 8,
      paddingHorizontal: 15,
      borderRadius: 20,
      borderWidth: 1,
    },
    activeFilter: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    inactiveFilter: {
      backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
      borderColor: theme.dark? theme.colors.whiteColor : theme.colors.blackColor,
      borderWidth: 1,
    },
    activeFilterText: {
      color: theme.colors.whiteColor,
      textTransform: 'capitalize',
      ...theme.fonts.ttCommonsProMediumSmall,
      letterSpacing: 0.3,
    },
    inactiveFilterText: {
      color:  theme.dark? theme.colors.whiteColor : theme.colors.blackColor,
      textTransform: 'capitalize',
      ...theme.fonts.ttCommonsProMediumSmall,
      letterSpacing: 0.3,
    },
    header: {
      ...theme.fonts.ttCommonsProSemiNormal,
      fontSize: 22,
      marginBottom: 10,
      marginLeft: 5,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    card: {
      backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 2,
      borderRadius: 10,
      marginBottom: 10,
      shadowColor: '#00000012',
      shadowOffset: {width: 0, height: -1},
      shadowOpacity: 1,
      shadowRadius: 2,
      elevation: 1,
      margin: 2,
      borderWidth: theme.dark ? 1 : 1,
      borderColor: theme.dark ? theme.colors.whiteColor : theme.colors.gray
    },
    jobTitle: {
      ...theme.fonts.ttCommonsProSemiBoldLarge,
      marginBottom: 8,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
      gap: 6,
    },
    dateText: {
      ...theme.fonts.ttCommonsProMediumSmall,
    },
    chip: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 50,
    },
    completed: {
      backgroundColor: '#D1FAE5',
    },
    pending: {
      backgroundColor: '#E0E7FF',
    },
    inProgress: {
      backgroundColor: '#FEF3C7',
    },
    assign: {
      backgroundColor: '#FCE7F3',
    },
    delayed: {
      backgroundColor: '#FEE2E2',
    },
    divider: {
      height: 1,
      backgroundColor: '#ddd',
      marginVertical: 10,
    },
    inspectorTitle: {
      ...theme.fonts.ttCommonsProSemiBoldLarge,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
      marginBottom: 16,
    },
    inspectorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 17,
    },
    avatar: {
      backgroundColor: '#28a745',
      marginRight: 10,
    },
    inspectorName: {
      ...theme.fonts.ttCommonsProMediumLarge,
      marginBottom: 3,
      color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
    },
    inspectorSubtitle: {
      ...theme.fonts.ttCommonsProMediumLarge,
      marginBottom: 3,
      color: theme.colors.secondary,
    },
    inspectorLicense: {
      color: theme.dark ? theme.colors.whiteColor :  theme.colors.blackColor,
      ...theme.fonts.ttCommonsProRegularMedium,
    },
    buttonRow: {
      flexDirection: 'row',
      // justifyContent: 'space-between',
      gap: width * 0.05,
    },
    chatButton: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.secondary,
      borderRadius: 5,
      gap: 2,
      paddingHorizontal: 30,
      paddingVertical: 8,
    },
    chatText: {
      color: theme.colors.secondary,
      ...theme.fonts.ttCommonsProSemiNormal,
    },
    callButton: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderRadius: 5,
      borderColor: theme.colors.primary,
      paddingVertical: 8,
      paddingHorizontal: 30,
    },
    callText: {
      color: theme.colors.primary,
      ...theme.fonts.ttCommonsProSemiNormal,
    },
    chipTextPending: {
      color: '#3730A3',
      ...theme.fonts.ttCommonsProMediumSmall,
    },
    chipTextInProgress: {
      color: '#B45309',
      ...theme.fonts.ttCommonsProMediumSmall,
    },
    chipTextCompleted: {
      color: '#115955',
      ...theme.fonts.ttCommonsProMediumSmall,
    },
    chipTextAssign: {
      color: '#9D174D',
      ...theme.fonts.ttCommonsProMediumSmall,
    },
    chipTextDelayed: {
      color: '#B91C1C',
      ...theme.fonts.ttCommonsProMediumSmall,
    },
    listWrapper: {
      flex: 1,
    },
    notFoundSubtitle: {
      color: theme.dark ? theme.colors.whiteColor :  theme.colors.blackColor,
      textAlign: 'center',
      paddingBottom: 10,
      ...theme.fonts.ttCommonsProMediumSmall,
    },
    notFoundTitle: {
      color: theme.dark ? theme.colors.whiteColor :  theme.colors.blackColor,
      textAlign: 'center',
      paddingBottom: 5,
      ...theme.fonts.ttCommonsProSemiBoldLarge,
    },
    notFoundButton: {
      backgroundColor: theme.colors.primary,
    },
    notFoundLabel: {
      ...theme.fonts.ttCommonsProSemiNormal,
    },
    notFoundMain: {
      paddingHorizontal: 30,
    },
    inspectorSection: {
      paddingBottom: 20,
    },
    assignInspectorButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: 5,
    },
    assignInspectorText: {
      color: theme.dark ? theme.colors.whiteColor : theme?.colors?.blackColor,
      ...theme.fonts.ttCommonsProSemiNormal,
    },
    maxHeight: {
      maxHeight: 250,
    },
    applyGap: {
      gap: 20,
    },
    linkWrap: {
      padding: 15,
      borderBottomWidth: 1,
      borderColor: '#ccc',
      backgroundColor: theme.colors.whiteColor,
    },
    flexBox: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    searchField: {
      marginBottom: 15,
      height: 40,
      backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
      padding: 0,
      ...theme.fonts.ttCommonsProRegularLarge,
      fontSize: 14
    },
    datePickerContainer: {
      marginBottom:15
    },
    clearBtn: {
      borderRadius: 8,
      marginTop: 5,
      padding: 0,
    },
    btnWrap: {
      padding: 7,
      paddingStart: 0,
    },
    clearBtnInspector: {
      borderRadius: 8,
      marginTop: 10,
    },
    btnMain: {
      flexDirection: 'row',
      gap: 10,
    },
    markerWrap: {
      flexDirection: 'row',
      gap: 8,
      alignItems: 'center',
      paddingLeft: 6,
    },
    inspectorWrapper: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    acceptJobWrap: {
      paddingBottom: 10,
      paddingLeft: 5,
    },
    acceptJobText: {
      color: '#B45309',
    },
    marginAuto: {
      margin: 'auto',
    },
  });
  return styles;
};

export default createStyles;
