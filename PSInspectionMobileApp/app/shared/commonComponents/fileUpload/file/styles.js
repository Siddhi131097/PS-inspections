import {Platform, StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap:6,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
      backgroundColor: theme.dark ? theme.colors.blackColor : theme?.colors?.surface,
      borderColor:theme.colors.gray2,
      borderWidth:1
      // ...Platform.select({
      //   ios: {
      //     shadowColor: '#0000001A',
      //     shadowOffset: {width: 0, height: 0},
      //     shadowRadius: 4,
      //     shadowOpacity: 1,
      //   },
      //   android: {
      //     elevation: 4,
      //     shadowColor: '#0000001A',
      //   },
      // }),
    },
    buttonContainer: {
      flex: 1,
      flexDirection: 'row',
    },
    contentContainer: {
      flex: 1,
      marginLeft: 10,
    },
    fileNameStyle: {
      lineHeight: 14,
      color: theme.colors.gray1,
    },
    fileSizeFontStyle: {
      lineHeight: 10,
      color: theme.colors.gray1,
      marginTop: 6,
    },
  });
};

export default createComponentStyles;
