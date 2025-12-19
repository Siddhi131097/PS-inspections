import React, {useCallback} from 'react';
import {View, Image} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {IconButton, useTheme} from 'react-native-paper';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

const CloseIcon = props => {
  const theme = useTheme();

  return (
    <Svg xmlns="http://www.w3.org/2000/svg" width={10} height={10} fill="none" {...props}>
      <Path
        fill={theme.dark ? theme.colors.whiteColor : theme?.colors?.blackColor}
        d="M6.972 2.084a.668.668 0 1 1 .944.944L5.96 4.985a.028.028 0 0 0 0 .04L7.916 6.98a.668.668 0 1 1-.944.944L5.015 5.97a.028.028 0 0 0-.04 0L3.02 7.925a.668.668 0 1 1-.945-.944l1.957-1.957a.028.028 0 0 0 0-.039L2.074 3.028a.668.668 0 0 1 .945-.944L4.975 4.04a.028.028 0 0 0 .03.007.028.028 0 0 0 .01-.007l1.957-1.956Z"
      />
    </Svg>
  );
};

export default function PhotoGrid({photos = [], handleFilter}) {
  const componentStyles = useThemedStyles(createComponentStyles);
  const {container, photoItem, removeButton} = componentStyles || {};

  const renderCloseIcon = useCallback(props => <CloseIcon {...props} />, []);

  return (
    <View style={container}>
      {photos.map(({filename, height, mime, notificationDate, path, size, width, id}) => (
        <View key={id} style={photoItem}>
          <Image width={80} height={80} source={{uri: path}} resizeMode="cover" />
          <IconButton
            icon={renderCloseIcon}
            style={removeButton}
            containerColor='transparent'
            onPress={() => {
              const copyPhotos = [...photos];
              const filteredPhotos = copyPhotos.filter(photo => photo.id !== id);

              handleFilter(filteredPhotos);
            }}
          />
        </View>
      ))}
    </View>
  );
}
