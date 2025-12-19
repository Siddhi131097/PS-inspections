import React, {useEffect, useState} from 'react';
import {StyleSheet, TouchableOpacity} from 'react-native';
import {TextInput} from 'react-native-paper';

import moment from 'moment';
import DateTimePickerModal from 'react-native-modal-datetime-picker';

import useThemedStyles from '../utils/theme/useThemedStyles';

import CalendarIcon from '../../assets/SVG/CalendarIcon';
import {useSelector} from 'react-redux';

export default function CustomTimePicker({onChange, placeHolder = 'Select Time', value = null, error}) {
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [selectedValue, setSelectedValue] = useState(value);

  const componentStyles = useThemedStyles(createComponentStyles);
  const {inputStyle} = componentStyles || {};

  const handleOnCancel = () => {
    setIsPickerVisible(false);
  };

  const handleOnConfirm = selectedDateTime => {
    setSelectedValue(selectedDateTime);
    setIsPickerVisible(false);
    if (onChange) {
      onChange(selectedDateTime);
    }
  };

  const formatTime = time => {
    if (!time) {
      return '';
    }

    if (typeof time === 'string') {
      const parsedTime = moment(time, ['HH:mm', 'h:mm A'], true);

      if (parsedTime.isValid()) {
        return parsedTime.format('hh:mm A');
      }

      return translations?.invalidTime;
    }

    return moment(time).format('hh:mm A');
  };

  useEffect(() => {
    setSelectedValue(value);
  }, [value]);

  return (
    <TouchableOpacity onPress={() => setIsPickerVisible(true)}>
      <TextInput
        editable={false}
        selectTextOnFocus={false}
        value={formatTime(selectedValue)}
        placeholder={placeHolder}
        label={placeHolder}
        right={<TextInput.Icon icon={CalendarIcon} />}
        mode="outlined"
        style={inputStyle}
        error={!!error}
      />

      <DateTimePickerModal
        mode="time"
        isVisible={isPickerVisible}
        onCancel={handleOnCancel}
        onConfirm={handleOnConfirm}
        is24Hour={false}
      />
    </TouchableOpacity>
  );
}

const createComponentStyles = theme => {
  return StyleSheet.create({
    inputStyle: {
      backgroundColor: theme.colors.surface,
    },
  });
};
