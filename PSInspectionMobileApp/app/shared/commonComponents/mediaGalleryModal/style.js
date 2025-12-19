import {Dimensions, StyleSheet} from 'react-native';

const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

export const mainStyle = theme => {
  const styles = StyleSheet.create({
    modalContainer: {
      flex: 1,
      backgroundColor: '#000',
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: 10,
      paddingLeft: 20,
      paddingRight: 5,
      paddingBottom: 10,
      zIndex: 10,
    },
    counterText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '600',
    },
    mediaItem: {
      width: SCREEN_WIDTH,
      height: SCREEN_HEIGHT - 100,
      justifyContent: 'center',
      alignItems: 'center',
    },
    imageTouchable: {
      width: '100%',
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    },
    mediaImage: {
      width: SCREEN_WIDTH,
      height: '100%',
    },
    videoTouchable: {
      width: '100%',
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    },
    videoPlaceholder: {
      width: '80%',
      aspectRatio: 16 / 9,
      backgroundColor: '#1a1a1a',
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      maxHeight: SCREEN_HEIGHT * 0.6,
    },
    playButtonLarge: {
      borderRadius: 40,
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      paddingVertical: 10,
      paddingHorizontal: 30,
    },
    playIconLarge: {
      color: '#000',
      fontSize: 40,
      marginTop: -7,
    },
    downloadButtonContainer: {
      borderRadius: 40,
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      width: 80,
      height: 80,
      justifyContent: 'center',
      alignItems: 'center',
    },
    downloadIcon: {
      margin: 0,
    },
    videoLabel: {
      color: '#fff',
      ...theme.fonts.ttCommonsProSemiBoldLarge,
      marginTop: 12,
    },
    webViewContainer: {
      flex: 1,
      backgroundColor: '#000',
    },
    webViewHeader: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      paddingTop: 10,
      paddingRight: 5,
      zIndex: 10,
    },
    webview: {
      flex: 1,
    },
    loaderContainer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#000',
    },
  });
  return styles;
};

