// shared/commonComponents/DocumentPreviewModal.js

import React, {useEffect, useState} from 'react';
import {Modal, View, ActivityIndicator} from 'react-native';
import {IconButton, Text} from 'react-native-paper';
import RNFS from 'react-native-fs';
import Pdf from 'react-native-pdf';
import {WebView} from 'react-native-webview';
import useThemedStyles from '../../utils/theme/useThemedStyles';
import {mainStyle} from './style';
import {useSelector} from 'react-redux';

const isPDF = (fileName = '') => fileName?.toLowerCase()?.endsWith('.pdf');
const isDOC = (fileName = '') => /\.(doc|docx)$/i.test(fileName);

const DocumentPreviewModal = ({visible, onClose, fileUrl, fileName}) => {
  const [localPath, setLocalPath] = useState(null);
  const [loading, setLoading] = useState(false);
  const styles = useThemedStyles(mainStyle);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const downloadAndSetPath = async () => {
    if (!fileUrl || !fileName) return;

    const fullPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;
    const exists = await RNFS.exists(fullPath);

    if (exists) {
      setLocalPath(fullPath);
    } else {
      setLoading(true);
      try {
        const result = await RNFS.downloadFile({
          fromUrl: fileUrl,
          toFile: fullPath,
        }).promise;

        if (result.statusCode === 200) {
          setLocalPath(fullPath);
        } else {
          console.warn('Failed to download. Status:', result.statusCode);
        }
      } catch (err) {
        console.error('Download error:', err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (visible) {
      setLocalPath(null);
      downloadAndSetPath();
    }
  }, [visible]);

  const renderViewer = () => {
    if (isPDF(fileName) && localPath) {
      return (
        <Pdf source={{uri: `file://${localPath}`}} style={styles.pdf} onError={e => console.error('PDF error:', e)} />
      );
    }

    if (isDOC(fileName)) {
      const viewerUrl = `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(fileUrl)}`;
      return (
        <WebView
          source={{uri: viewerUrl}}
          startInLoadingState
          renderLoading={() => <ActivityIndicator style={styles.loader} size="small" />}
          style={styles.webview}
        />
      );
    }

    return <Text style={styles.notSupport}>{translations?.fileTypeNotSupported}</Text>;
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <IconButton icon="close" onPress={onClose} containerColor='transparent'/>
        </View>
        {loading ? <ActivityIndicator size="small" style={styles.loader} /> : renderViewer()}
      </View>
    </Modal>
  );
};

export default DocumentPreviewModal;
