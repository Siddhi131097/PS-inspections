import React from 'react';
import {View} from 'react-native';
import {HelperText} from 'react-native-paper';
import {Controller} from 'react-hook-form';

import CustomTimePicker from '../../../shared/commonComponents/customTimePicker';

export default function ControlledTimePicker({control, name, error, dependencies = [], trigger, ...props}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({field: {onChange, value}}) => {
        const handleDateChange = selectedDate => {
          onChange(selectedDate);

          if (dependencies?.length > 0) {
            dependencies.forEach(dep => trigger(dep));
          }
        };

        return (
          <View>
            <CustomTimePicker
              placeHolder={props?.label}
              mode={props?.mode}
              value={value}
              onChange={handleDateChange}
              error={error}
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
