import React, {useState} from 'react';
import {TouchableWithoutFeedback, View} from 'react-native';
import {IconButton, Text, useTheme} from 'react-native-paper';
import PDFIcon from '../../../../assets/SVG/PDFIcon';
import useThemedStyles from '../../../utils/theme/useThemedStyles';
import createComponentStyles from './styles';
import DocumentPreviewModal from '../../documentPreviewModal';
import EyeIcon from '../../../../assets/SVG/EyeIcon';

export default function File({
  file,
  callback,
  isRemoveNeeded = true,
  textStyle,
  containerStyle,
  isOpenIcon = false,
  showDocument = true,
  isDownloadNeeded = false,
  handleDownload,
  iconSize = 22
}) {
  const {size, name, filename, fileName, fileSize, url, fileUrl} = file || {};
  const [modalVisible, setModalVisible] = useState(false);
  const theme = useTheme();

  const componentStyles = useThemedStyles(createComponentStyles);
  const {container, contentContainer, fileNameStyle, fileSizeFontStyle, buttonContainer} = componentStyles || {};

  const handleClickRemoveIcon = () => callback();

  const openModal = () => {
    setModalVisible(true);
  };

  return (
    <>
      <View style={[container, containerStyle]}>
        {showDocument && (
          <View style={buttonContainer}>
            <PDFIcon />
            <View style={contentContainer}>
              <Text style={[fileNameStyle, textStyle]} numberOfLines={3} variant="ttCommonsProLightSmall">
                {name || filename || fileName}
              </Text>
              {(size || fileSize) && (
                <Text variant="ttCommonsProLightExtraSmall" style={[fileSizeFontStyle, textStyle]}>
                  {((size || fileSize) / (1024 * 1024)).toFixed(2)} MB
                </Text>
              )}
            </View>
          </View>
        )}
        <View style={{ alignItems: 'center', flexDirection: 'row' }}>
          {isDownloadNeeded && <IconButton icon="tray-arrow-down" size={iconSize} onPress={handleDownload} iconColor={theme.colors.secondary} containerColor='transparent'/>}
          {isRemoveNeeded && <IconButton icon="close" size={24} onPress={handleClickRemoveIcon} containerColor='transparent'/>}
          {isOpenIcon && (
            <TouchableWithoutFeedback onPress={openModal}>
              <EyeIcon />
            </TouchableWithoutFeedback>
          )}
        </View>
      </View>

      <DocumentPreviewModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        fileUrl={url ?? fileUrl}
        fileName={name || filename || fileName}
      />
    </>
  );
}
