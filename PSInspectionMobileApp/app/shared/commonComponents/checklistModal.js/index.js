import React, {useEffect, useState} from 'react';
import {View, Text, Modal, TouchableOpacity, TouchableWithoutFeedback, ScrollView} from 'react-native';
import {RadioButton, Button} from 'react-native-paper';
import useThemedStyles from '../../utils/theme/useThemedStyles';
import statusStyle from './style';
import {useSelector} from 'react-redux';

const CheckListModal = ({ visible, onClose, onSelect, selectedStatus, options }) => {
  const [value, setValue] = useState();
  const styles = useThemedStyles(statusStyle);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const handleSelect = () => {
    onSelect(value);
    onClose();
  };

  useEffect(() => {
    setValue(selectedStatus);
  }, [selectedStatus]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={() => {}}>
            <View style={styles.modalBox}>
              <Text style={styles.title}>{translations?.updateJobStatus}</Text>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="always"
                style={{maxHeight: '100%'}}>
                <RadioButton.Group onValueChange={setValue} value={value}>
                  {options.map(status => (
                    <TouchableOpacity
                      key={status.value ?? status?.externalFieldId}
                      style={styles.row}
                      onPress={() => setValue(status.value ?? status?.externalFieldId)}>
                      {status.icon && <View style={styles.icon}>{status.icon}</View>}
                      <Text style={styles.label}>{status.label ?? status.name}</Text>
                      <RadioButton.Android value={status.value ?? status?.externalFieldId} color="#009F4D" />
                    </TouchableOpacity>
                  ))}
                </RadioButton.Group>
              </ScrollView>

              <Button
                mode="outlined"
                onPress={handleSelect}
                style={styles.selectButton}
                labelStyle={styles.selectLabel}
                compact={true}>
                {translations?.select}
              </Button>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default CheckListModal;
