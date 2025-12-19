import {Platform, StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    container: {
      paddingVertical: 10,
      paddingHorizontal: 20,
      backgroundColor: theme?.colors?.gray7,
      borderRadius: 8,
      ...Platform.select({
        ios: {
          shadowColor: 'rgba(0, 0, 0, 0.1)',
          shadowOffset: {width: 0, height: 0},
          shadowRadius: 4,
          shadowOpacity: 1,
        },
        android: {
          elevation: 4,
          shadowColor: 'rgba(0, 0, 0, 0.1)',
        },
      }),
    },
    labelStyle: {
      marginBottom: 10,
    },
    uploadButton: {
      borderWidth: 1,
      borderColor: theme.colors.gray1,
      borderStyle: 'dashed',
      borderRadius: 8,
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      height: 90,
    },
    uploadButtonContent: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    infoText: {
      marginTop: 6,
      color: theme.colors.onSurface,
    },
    marginVertical16: {
      marginVertical: 16,
    },
    errorText:{
      color:theme.colors.error
    },
    bottomSpace: {
      marginBottom: 10
    }
  });
};

export default createComponentStyles;
