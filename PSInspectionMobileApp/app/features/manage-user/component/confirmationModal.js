// shared/components/ConfirmationModal.js
import React from 'react';
import {Modal, View, Text, StyleSheet} from 'react-native';
import {Button, useTheme} from 'react-native-paper';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import {useSelector} from 'react-redux';

const ConfirmationModal = ({visible, title, message, onConfirm, onCancel}) => {
  const theme = useTheme();
  const styles = useThemedStyles(mainStyle);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.actions}>
            <Button onPress={onCancel} labelStyle={{...theme.fonts.ttCommonsProMediumLarge}}>
              {translations?.cancel ?? "Cancel"}
            </Button>
            <Button
              mode="contained"
              onPress={onConfirm}
              style={styles.confirmBtn}
              labelStyle={{...theme.fonts.ttCommonsProMediumLarge}}>
              {translations?.yes ?? "Yes"}
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const mainStyle = theme => {
  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.3)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    container: {
      width: '80%',
      backgroundColor: theme.colors.whiteColor,
      borderRadius: 10,
      padding: 20,
    },
    title: {
      ...theme.fonts.ttCommonsProSemiBoldLarge,
      marginBottom: 10,
    },
    message: {
      ...theme.fonts.ttCommonsProMediumLarge,
      marginBottom: 20,
    },
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 10,
    },
    confirmBtn: {
      marginLeft: 10,
    },
  });

  return styles;
};

export default ConfirmationModal;
