import React, {useEffect, useState} from 'react';
import {Alert, TouchableOpacity, View} from 'react-native';
import {useSelector} from 'react-redux';
import {Text} from 'react-native-paper';
import useThemedStyles from '../../utils/theme/useThemedStyles';
import createComponentStyles from './styles';
import UploadIcon from '../../../assets/SVG/UploadIcon';
import {checkStoragePermission} from '../../utils/helper/permissions';
import {pickDocument} from '../../commonServices/fileUploadService';

import File from './file';

export default function FileUpload({label, message, iconLabel, value, onFileChange, error}) {
  const [file, setFile] = useState(value);

  const styles = useThemedStyles(createComponentStyles);
  const {container, uploadButton, uploadButtonContent, labelStyle, infoText, marginVertical16, errorText, bottomSpace} =
    styles || {};

  const pickAndUploadFile = async () => {
    try {
      const hasPermission = await checkStoragePermission();

      if (!hasPermission) {
        Alert.alert('Permission denied', 'Cannot access storage to upload files');
        return;
      }

      const pickDocumentResponse = await pickDocument();

      if (pickDocumentResponse.size && pickDocumentResponse.size > 10 * 1024 * 1024) {
        Alert.alert('Error', 'File size limit 10MB');
        return;
      }

      setFile([pickDocumentResponse]);
      const pdfWithIds =
        [pickDocumentResponse]?.length > 0 &&
        [pickDocumentResponse]?.map((files, index) => ({
          filename: files.name,
          mime: files.type,
          path: files.uri,
          size: files.size,
          documentType: 'workOrder',
          id: `${Date.now()}-${index}`,
          isNew: true,
        }));

      onFileChange(pdfWithIds);
    } catch (error) {
      console.log('%c Line:15 🥤 error', 'color:#42b983', error);
    }
  };

  useEffect(() => {
    setFile(value);
  }, [value]);

  return (
    <>
      <View style={container}>
        <Text variant="ttCommonsProMediumNormal" style={labelStyle}>
          {label}
        </Text>

        <View>
          <TouchableOpacity style={uploadButton} onPress={pickAndUploadFile}>
            <View style={uploadButtonContent}>
              <UploadIcon />
              <Text variant="ttCommonsProRegularSmall">{iconLabel}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* File Size Limit Text  */}
        <Text variant="ttCommonsProLightExtraSmall" style={infoText}>
          {message}
        </Text>
      </View>
      {error && (
        <Text variant="ttCommonsProLightExtraSmall" style={[infoText, errorText]}>
          {error}
        </Text>
      )}

      <View style={[marginVertical16, bottomSpace]}>
        {file
          ? file?.map(file => (
              <File
                file={file}
                callback={() => {
                  setFile([]);
                  onFileChange([]);
                }}
              />
            ))
          : null}
      </View>
    </>
  );
}
