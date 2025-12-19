import React from 'react';
import {TouchableOpacity, View} from 'react-native';
import {Text} from 'react-native-paper';

import {useDispatch} from 'react-redux';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

import MarkerIcon from '../../../../assets/SVG/MarkerIcon';
import {setAddress} from '../../../../shared/store/slices/locationSlice';

export default function RecentLocationItem({item, onClose}) {
  const dispatch = useDispatch();

  const componentStyles = useThemedStyles(createComponentStyles);
  const {locationItem, locationTextContainer, subTitleStyle, markerContainer} = componentStyles || {};

  const handlePressLocation = () => {
    const coordinates = {
      latitude: item?.latitude,
      longitude: item?.longitude,
    };

    dispatch(
      setAddress({
        ...coordinates,
        loc: {
          line1: item?.main_text,
          line2: item?.secondary_text,
        },
      }),
    );

    onClose();
  };

  return (
    <TouchableOpacity style={locationItem} onPress={handlePressLocation}>
      <View style={markerContainer}>
        <MarkerIcon />
        <Text variant="ttCommonsProRegularSmall" style={subTitleStyle}>
          {item?.distance} Km
        </Text>
      </View>
      <View style={locationTextContainer}>
        <Text variant="ttCommonsProMediumSmall">{item?.main_text}</Text>
        <Text variant="ttCommonsProRegularSmall" style={subTitleStyle}>
          {item?.secondary_text}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
