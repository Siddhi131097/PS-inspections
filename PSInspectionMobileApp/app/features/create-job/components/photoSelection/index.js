import React, {useContext} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {HelperText, Surface, Text} from 'react-native-paper';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';
import {ThemeContext} from '../../../../shared/utils/theme/themeContext';

import GalleryIcon from '../../../../assets/SVG/GalleryIcon';
import CameraIcon from '../../../../assets/SVG/CameraIcon';
import PhotoGrid from '../photoGrid';

import {mediaSelectionService} from '../../../../shared/utils/helper/image-upload';
import {useSelector} from 'react-redux';

export default function PhotoSelection({error, photos = [], onPhotoSelect}) {
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const componentStyles = useThemedStyles(createComponentStyles);
  const {
    photoSelectionContainer,
    uploadButton,
    orText,
    uploadOptions,
    uploadButtonContent,
    infoText,
    applyMarginBottomWhenGridNotAvailable,
    helperTextMarginTop,
  } = componentStyles || {};

  const handleTakeAction = async option => {
    try {
      const photosArr = [];

      const mediaSelectionResponse = await mediaSelectionService.handleMediaSelection({
        source: option,
        multiple: option !== 'camera',
      });
      // Handle When User Upload file
      if (mediaSelectionResponse && Array.isArray(mediaSelectionResponse)) {
        photosArr.push(...mediaSelectionResponse);
      } else if (mediaSelectionResponse) {
        photosArr.push(mediaSelectionResponse);
      }

      // Add unique IDs to each photo
      const photosWithIds =
        photosArr?.length > 0 &&
        photosArr.map((photo, index) => ({
          ...photo,
          documentType: 'imagesByCustomer',
          id: `${Date.now()}-${index}`, // Generate a unique ID using timestamp and index
        }));

      // Only 3 photos allowed
      const updatedPhotos = [...photos, ...photosWithIds].slice(0, 3);
      onPhotoSelect(updatedPhotos);
    } catch (catchBlockError) {
      // console.error('%c Line:16 🍷 error', 'color:#ffdd4d', catchBlockError);
    }
  };

  return (
    <>
      <Surface
        elevation={0}
        style={[photoSelectionContainer, photos.length === 0 && applyMarginBottomWhenGridNotAvailable]}>
        <Text variant="ttCommonsProMediumLarge">
          {translations?.uploadPhotos} <Text variant="ttCommonsProThinExtraSmall">({translations?.max3})</Text>
        </Text>
        {/* Upload Options  */}
        <View style={uploadOptions}>
          <TouchableOpacity style={uploadButton} onPress={() => handleTakeAction('gallery')}>
            <View style={uploadButtonContent}>
              <GalleryIcon />
              <Text variant="ttCommonsProRegularSmall">{translations?.uploadPhotos}</Text>
            </View>
          </TouchableOpacity>

          <Text style={orText}>{translations?.or}</Text>

          <TouchableOpacity style={uploadButton} onPress={() => handleTakeAction('camera')}>
            <View style={uploadButtonContent}>
              <CameraIcon />
              <Text variant="ttCommonsProRegularSmall">{translations?.takePhotos}</Text>
            </View>
          </TouchableOpacity>
        </View>
        {/* File Size Limit Text  */}
        <Text variant="ttCommonsProThinExtraSmall" style={infoText}>
          {translations?.photoUploadConstraint}
        </Text>
      </Surface>

      {error && (
        <HelperText type="error" style={helperTextMarginTop}>
          {error}
        </HelperText>
      )}

      {photos.length ? <PhotoGrid photos={photos} handleFilter={onPhotoSelect} /> : null}
    </>
  );
}
