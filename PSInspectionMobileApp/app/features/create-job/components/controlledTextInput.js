import React from 'react';
import {View} from 'react-native';
import {HelperText, TextInput} from 'react-native-paper';

import {Controller} from 'react-hook-form';

// Custom function to convert HTML to plain text while preserving whitespace
const htmlToPlainText = (html) => {
  if (!html || typeof html !== 'string') return html;
  
  // Replace HTML entities
  let text = html
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
  
  // Remove HTML tags but preserve content and whitespace
  text = text.replace(/<[^>]*>/g, '');
  
  return text;
};

//TODO: Make TextInput Style as Figma
export default function ControlledTextInput({control, name, error, ...props}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({field: {onChange, onBlur, value}}) => {
        // Convert HTML to plain text for display only, preserving all whitespace
        const plainText = name === "additionalNotes" && typeof value === 'string'
          ? htmlToPlainText(value)
          : value;

        return (<View>
          <TextInput 
            mode="outlined" 
            onBlur={onBlur} 
            onChangeText={onChange} 
            value={plainText} 
            error={!!error} 
            multiline={name === "additionalNotes"}
            {...props} 
          />
          {error && <HelperText type="error">{error?.message}</HelperText>}
        </View>)
      }}
    />
  );
}
