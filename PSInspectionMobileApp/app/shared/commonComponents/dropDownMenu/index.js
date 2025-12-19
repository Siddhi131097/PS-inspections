import React, {useEffect, useRef, useState} from 'react';
import {Animated, Text, TouchableOpacity, View} from 'react-native';
import {Icon, useTheme, Menu} from 'react-native-paper';

import useThemedStyles from '../../utils/theme/useThemedStyles';
import createComponentStyles from './styles';

export default function DropDownMenu({
  options = [],
  value,
  onChange,
  placeholder = 'Select an option',
  error,
  onClear = () => onChange(null),
  showClearButton = false,
  externalStyle = {},
}) {
  const [visible, setVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [menuPosition, setMenuPosition] = useState({x: 0, y: 0, width: 0});

  const theme = useTheme();
  const componentStyles = useThemedStyles(createComponentStyles);
  const {container, inputContainer, inputRow, inputText, placeholderText, menuStyle, errorText} = componentStyles || {};

  // const isValueEmpty = !value || Object.keys(value).length === 0;
  const isValueEmpty = !value || (typeof value === 'object' && Object.keys(value).length === 0);
  const labelAnimation = useRef(new Animated.Value(isValueEmpty ? 0 : 1)).current;
  const inputRef = useRef(null); // Ref to anchor the Menu

  const animateLabel = toValue => {
    Animated.timing(labelAnimation, {
      toValue,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleFocus = () => {
    // Get position of the TouchableOpacity
    inputRef.current.measure((x, y, width, height, pageX, pageY) => {
      setMenuPosition({
        x: pageX,
        y: pageY + height,
        width: width,
      });

      setIsFocused(true);
      setVisible(true);
      animateLabel(1);
    });
  };

  const handleBlur = () => {
    setIsFocused(false);
    setVisible(false);
    if (isValueEmpty) {
      animateLabel(0);
    }
  };

  const handleSelect = option => {
    onChange(option);
    setVisible(false);
    animateLabel(1);
    setIsFocused(false);
  };

  const getDisplayText = () => value?.value ?? value ?? '';

  const labelStyle = {
    position: 'absolute',
    left: 12,
    top: labelAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [14, -8],
    }),
    fontSize: labelAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [16, 12],
    }),
    color: error ? theme?.colors?.error : isFocused ? theme?.colors?.primary : theme?.colors?.onSurfaceVariant,
    backgroundColor: isFocused || !isValueEmpty ? theme?.colors?.surface : 'transparent',
    paddingHorizontal: 4,
  };

  const borderColor = error ? theme?.colors?.error : isFocused ? theme?.colors?.primary : theme?.colors?.outline;

  useEffect(() => {
    if (!isValueEmpty) {
      animateLabel(1);
    } else if (!isFocused) {
      animateLabel(0);
    }
  }, [value]);

  return (
    <View style={container}>
      <TouchableOpacity
        ref={inputRef}
        activeOpacity={0.7}
        style={[
          inputContainer,
          {borderColor, borderWidth: isFocused ? 2 : 1},
          error && {borderColor: theme?.colors?.error},
        ]}
        onPress={handleFocus}>
        <Animated.Text style={labelStyle}>{placeholder}</Animated.Text>
        <View style={[inputRow, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
          <Text
            style={[
              externalStyle,
              inputText,
              isValueEmpty && placeholderText,
              { flex: 1, paddingRight: 8 }  // ensure text doesn't overlap icon
            ]}
            numberOfLines={1}>
            {getDisplayText()}
          </Text>

          {showClearButton && !isValueEmpty ? (
            <TouchableOpacity onPress={onClear}>
              <Icon source="close" size={20} color={theme?.colors?.onSurfaceVariant} />
            </TouchableOpacity>
          ) : (
            <Icon source={visible ? 'chevron-up' : 'chevron-down'} size={24} color={theme?.colors?.onSurfaceVariant} />
          )}
        </View>
      </TouchableOpacity>

      <Menu
        visible={visible}
        onDismiss={handleBlur}
        anchor={menuPosition}
        style={[menuStyle, { width: menuPosition.width }]}
        contentStyle={{ backgroundColor: theme.dark ? theme.colors.surface : theme?.colors?.whiteColor }}>
        {options.map((item, _idx) => (
          <TouchableOpacity
            key={item?.id?.toString() ?? _idx}
            onPress={() => handleSelect(item)}
            style={{ paddingVertical: 12, paddingHorizontal: 16, width: '100%' }}>
            <Text style={[externalStyle, inputText, { flexShrink: 1 }]}>
              {item?.value ?? item}
            </Text>
          </TouchableOpacity>
        ))}
      </Menu>

      {error && <Text style={errorText}>{error?.message}</Text>}
    </View>
  );
}
