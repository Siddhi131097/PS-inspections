import React, {useEffect, useRef, useState} from 'react';
import {Pressable, StyleSheet, TouchableOpacity, View} from 'react-native';
import {TextInput, useTheme} from 'react-native-paper';

import DateTimePickerModal from 'react-native-modal-datetime-picker';
import CalendarIcon from '../../assets/SVG/CalendarIcon';

import useThemedStyles from '../utils/theme/useThemedStyles';

import moment from 'moment';
import {useSelector} from 'react-redux';

export default function CustomDatePicker({
  onChange,
  maximumDate,
  mode = 'date',
  placeholder = 'Select Date',
  value = null,
  minimumDate = new Date(),
  error,
  isDisabled = false,
}) {
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const theme = useTheme();

  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [selectedValue, setSelectedValue] = useState(value);
  const lastCloseTsRef = useRef(0);
  const OPEN_COOLDOWN_MS = 350;

  const componentStyles = useThemedStyles(createComponentStyles);
  const {inputStyle} = componentStyles || {};

  const handleOnCancel = () => {
    setIsPickerVisible(false);
    lastCloseTsRef.current = Date.now();
  };

  const handleOnConfirm = selectedDateTime => {
    setSelectedValue(selectedDateTime);
    setIsPickerVisible(false);
    lastCloseTsRef.current = Date.now();
    // Defer onChange until after modal has begun closing to avoid immediate reopen
    if (onChange) {
      setTimeout(() => onChange(selectedDateTime), 0);
    }
  };

  const tryOpenPicker = () => {
    if (isPickerVisible) return;
    const now = Date.now();
    if (now - lastCloseTsRef.current < OPEN_COOLDOWN_MS) return;
    setIsPickerVisible(true);
  };

  const dateFormat = dateString => {
    if (dateString && typeof dateString === 'string') {
      const trimmedDate = dateString.trim();

      let parsedDate = moment(trimmedDate, 'DD/MM/YYYY HH:mm:ss', true);

      if (!parsedDate.isValid()) {
        parsedDate = moment(trimmedDate, 'MM/DD/YYYY HH:mm:ss', true);
      }

      if (!parsedDate.isValid()) {
        return translations?.invalidDate;
      }

      return parsedDate.format('DD-MM-YYYY');
    }
    return `${dateString.getDate()}-${dateString.getMonth() + 1}-${dateString.getFullYear()}`;
  };

  const formatDateTime = date => {
    if (!date) {
      return '';
    }

    const formattedDate = dateFormat(date);

    if (mode === 'datetime') {
      return `${formattedDate} ${moment(date).format('hh:mm A')}`;
    } else {
      return formattedDate;
    }
  };

  useEffect(() => {
    setSelectedValue(value);
  }, [value]);

  return (
    <View style={{position: 'relative'}}>
      <TextInput
        editable={false}
        selectTextOnFocus={false}
        value={formatDateTime(selectedValue)}
        placeholder={placeholder}
        label={placeholder}
        right={<TextInput.Icon icon={CalendarIcon}color={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor} />} 
        mode="outlined"
        style={[inputStyle, {borderRadius: 10}]}
        error={!!error}
        disabled={isDisabled}
      />
      {!isDisabled && !isPickerVisible && (
        <Pressable style={StyleSheet.absoluteFill} onPress={tryOpenPicker} />
      )}
      <DateTimePickerModal
        isVisible={isPickerVisible}
        mode={mode}
        onCancel={handleOnCancel}
        onConfirm={handleOnConfirm}
        date={selectedValue ? (typeof selectedValue === 'string' ? new Date(selectedValue) : selectedValue) : undefined}
        minimumDate={minimumDate}
        maximumDate={maximumDate}
      />
    </View>
  );
}

const createComponentStyles = theme => {
  return StyleSheet.create({
    inputStyle: {
      backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
    },
  });
};
