import {StyleSheet} from 'react-native';

const createComponentStyles = theme => {
  return StyleSheet.create({
    flex1: {
      flex: 1,
    },
    inputContainer: {
      flexDirection: 'column',
      gap: 16,
      marginBottom: 20,
    },
    input: {
      backgroundColor: theme.colors.surface,      
    },
    inputContentStyle:{
      color: theme.dark ?theme.colors.whiteColor : theme.colors.blackColor 
    },
    inputRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 20,
    },
    submitButton: {
      borderRadius: 8,
      paddingVertical: 0,
    },
    submitButtonLabel: {
      ...theme.fonts.ttCommonsProSemiBoldMedium,
      paddingVertical: 14,
      marginVertical: 0,
      marginHorizontal: 0,
    },
  });
};

export default createComponentStyles;
