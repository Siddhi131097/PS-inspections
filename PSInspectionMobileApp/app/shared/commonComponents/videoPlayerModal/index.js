import React from 'react';
import {Modal, View, ActivityIndicator} from 'react-native';
import {IconButton} from 'react-native-paper';
import {WebView} from 'react-native-webview';
import useThemedStyles from '../../utils/theme/useThemedStyles';
import {mainStyle} from './style';

const VideoPlayerModal = ({visible, onClose, videoUrl}) => {
  const styles = useThemedStyles(mainStyle);

  if (!videoUrl) return null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <IconButton icon="close" onPress={onClose} containerColor="transparent" iconColor="#fff" />
        </View>
        <WebView
          source={{uri: videoUrl}}
          style={styles.webview}
          allowsFullscreenVideo
          mediaPlaybackRequiresUserAction={false}
          startInLoadingState
          renderLoading={() => (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color="#fff" />
            </View>
          )}
        />
      </View>
    </Modal>
  );
};

export default VideoPlayerModal;

