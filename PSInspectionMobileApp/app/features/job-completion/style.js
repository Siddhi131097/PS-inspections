import {StyleSheet} from 'react-native';

const createStyles = theme => {
  const styles = StyleSheet.create({
    flex1: {flex: 1},
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      paddingHorizontal: 20,
      paddingVertical: 10,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      marginBottom: 12,
      marginLeft: 6,
    },
    sectionSubtitle: {
      fontSize: 16,
      fontWeight: '500',
      marginBottom: 12,
    },
    labelSmall: {
      ...theme.fonts.ttCommonsProMediumLarge,
      color: '#666',
    },
    jobId: {
      backgroundColor: '#F1E6FF',
      color: '#6A0DAD',
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 10,
      marginBottom: 10,
      alignSelf: 'flex-start',
      fontWeight: '500',
    },
    jobTitle: {
      fontSize: 16,
      fontWeight: '500',
      marginBottom: 10,
    },
    card: {
      backgroundColor: '#fff',
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      shadowColor: '#000',
      elevation: 1,
    },
    radioLabel: {
      marginTop: 16,
      fontWeight: '500',
    },
    radioGroup: {
      flexDirection: 'row',
      marginLeft: -8,
    },
    error: {
      color: theme.colors.error,
      fontSize: 12,
      marginBottom: 6,
    },
    footer: {
      paddingHorizontal: 25,
      paddingVertical: 14,
      backgroundColor: '#fff',
      borderTopWidth: 1,
      borderColor: '#E0E0E0',
      justifyContent: 'center',
      alignItems: 'flex-end',
    },
    nextButton: {
      borderColor: '#009F4D',
      borderWidth: 1.5,
      borderRadius: 8,
    },
    nextButtonLabel: {
      color: theme.colors.primary,
      paddingHorizontal: 20,
    },
  });
  return styles;
};

export default createStyles;
