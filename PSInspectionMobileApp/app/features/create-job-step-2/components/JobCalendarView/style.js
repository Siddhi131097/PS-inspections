import {StyleSheet} from 'react-native';

export const mainStyle = theme => {
  const styles = StyleSheet.create({
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      margin: 8,
    },
    headerText: {
      fontSize: 20,
      lineHeight:40,
      fontWeight: 'bold',
      textAlign: 'center',
    },
    modalBackdrop: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0,0,0,0.25)',
    },
    modalCard: {
      backgroundColor: '#fff',
      borderRadius: 10,
      padding: 10,
      paddingBottom:0,
      width: '80%',
      shadowColor: '#000',
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 6,
      gap: 5,
    },
    cardTitle: {
      ...theme.fonts.ttCommonsProMediumLarge,
    },
    modalTitle: {
      ...theme.fonts.ttCommonsProBoldNormal,
    },
    modalDate: {
      borderRadius: 8,
      padding: 5,
      color: "rgba(109, 40, 217, 1)",
      paddingLeft:0
    },
    modalDesc: {
      ...theme.fonts.ttCommonsProLightSmall,
      lineHeight:16,
      color: '#333',
    },
    modalAddr: {
      ...theme.fonts.ttCommonsProLightSmall,
      lineHeight:16,
      color: '#666',
    },
    image: {
      width: '100%',
      height: 120,
      borderRadius: 8,
      marginBottom: 12,
    },
    closeBtn: {
      alignSelf: 'flex-end',
      marginTop: 8,
    },
    closeBtnText: {
      fontWeight: 'bold',
    },
    customEventContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#E3F2FD',
      borderRadius: 7,
      minHeight: 50,
      maxHeight: 36,
      overflow: 'hidden',
    },
    eventImage: {
      width: 22,
      height: 22,
      borderRadius: 4,
      marginRight: 4,
    },
    eventTitle: {
      fontSize: 8,
      color: '#1976D2',
    },
    eventStatus: {
      fontSize: 10,
      color: '#666',
    },
    margin: {
      margin: 20
    },
    cellStyle: {
      borderRadius: 6,
      overflow: 'hidden'
    },
    flex1:{
      flex: 1
    }
  });
  return styles;
};
