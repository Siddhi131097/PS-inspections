import {StyleSheet} from 'react-native';
import {height, width} from './constant';

const createCommonStyle = theme => {
  const styles = StyleSheet.create({
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    flexDirection:{
      flexDirection:'column'
    },
    flexContainer: {
      flex: 1,
    },
    flexMax:{
      flex:8
    },
    halfFlexContainer: {
      flex: 0.5,
    },
    halfFlexContainerWithCenterAlignment: {
      flex: 0.5,
      justifyContent: 'center',
      alignItems: 'center',
    },
    rowContainerWithCenterAlignment: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    rowContainerWithSpaceBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    rowContainerForCornerAlignment: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    rowContainerWithTopAlignment: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    row: {
      flexDirection: 'row',
    },
    spaceBetween: {
      justifyContent: 'space-between',
    },
    contentContainerStyle: {
      flexGrow: 1,
    },
    p5: {
      padding: width * 0.014,
    },
    p10: {
      padding: width * 0.028,
    },
    p12: {
      padding: width * 0.033,
    },
    p15: {
      padding: width * 0.042,
    },
    p16: {
      padding: width * 0.044,
    },
    pt10: {
      paddingTop: height * 0.0125,
    },
    pt20: {
      paddingTop: height * 0.025,
    },
    mb5: {
      marginBottom: height * 0.00625,
    },
    mb10: {
      marginBottom: height * 0.0125,
    },
    mb20: {
      marginBottom: height * 0.025,
    },
    mt2: {
      marginTop: height * 0.006,
    },
    mt4: {
      marginTop: height * 0.005,
    },
    mt5: {
      marginTop: height * 0.00625,
    },
    mt10: {
      marginTop: height * 0.0125,
    },
    mt15: {
      marginTop: height * 0.01875,
    },
    mt20: {
      marginTop: height * 0.025,
    },
    mt30: {
      marginTop: height * 0.0375,
    },
    mt40: {
      marginTop: height * 0.05,
    },
    mt50p: {
      marginTop: height * 0.46,
    },
    mh5: {
      marginHorizontal: width * 0.014,
    },
    mh10: {
      marginHorizontal: width * 0.028,
    },
    mh20: {
      marginHorizontal: width * 0.056,
    },
    mh28: {
      marginHorizontal: width * 0.078,
    },
    ml10: {
      marginLeft: width * 0.027,
    },
    ml25: {
      marginLeft: width * 0.069,
    },
    mr10: {
      marginRight: width * 0.027,
    },
    mr25: {
      marginRight: width * 0.069,
    },
    mv15: {
      marginVertical: height * 0.01875,
    },
    mv30: {
      marginVertical: height * 0.0375,
    },
    shadow: {
      // shadowColor: theme.color.black,
      shadowOffset: {
        width: width * 0.028,
        height: height * 0.02,
      },
      shadowOpacity: 0.6,
      shadowRadius: 14,
      elevation: 10,
    },
    marginHoriZontal: {
      marginHorizontal: width * 0.078,
    },
    wrap: {
      flexWrap: 'wrap',
    },
    activityIndicator: {
      flex: 1,
      alignSelf: 'center',
    },
    flexEnd: {
      flex: 1,
      alignItems: 'flex-end',
    },
    selfFlexEnd: {
      alignSelf: 'flex-end',
    },
    modalBack: {
      // backgroundColor: theme.color.black,
    },
    backgroundContainer: {
      flex: 1,
      backgroundColor: theme.color.white,
    },
    iconStyle: {
      width: width * 0.056,
      height: height * 0.025,
    },
    fullWidth: {
      width: '100%',
    },
    logoSize: {width: 200, height: 36},
  });
  return styles;
};

export default createCommonStyle;
