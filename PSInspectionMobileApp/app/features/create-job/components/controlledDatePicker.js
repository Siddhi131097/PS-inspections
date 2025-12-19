import React from 'react';
import {View} from 'react-native';
import {HelperText} from 'react-native-paper';

import {Controller} from 'react-hook-form';
import CustomDatePicker from '../../../shared/commonComponents/customDatePicker';

export default function ControlledDatePicker({control, name, error, dependencies = [], trigger, ...props}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({field: {onChange, value}}) => {
        const handleDateChange = selectedDate => {
          onChange(selectedDate);
          if (dependencies?.length > 0) {
            dependencies?.forEach(dep => trigger(dep));
          }
        };

        return (
          <View>
            <CustomDatePicker
              placeholder={props?.label}
              mode={props?.mode}
              value={value}
              onChange={handleDateChange}
              error={error}
              maximumDate={props?.maximumDate}
            />
            {error && (
              <HelperText type="error" visible={!!error}>
                {error?.message}
              </HelperText>
            )}
          </View>
        );
      }}
    />
  );
}
