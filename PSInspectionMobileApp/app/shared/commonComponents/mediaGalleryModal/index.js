import React, {useState, useRef, useEffect, useMemo, useCallback} from 'react';
import {Modal, View, Dimensions, TouchableOpacity, FlatList, Image, ActivityIndicator, Platform} from 'react-native';
import {IconButton, Text} from 'react-native-paper';
import {WebView} from 'react-native-webview';
import ImageViewing from 'react-native-image-viewing';
import useThemedStyles from '../../utils/theme/useThemedStyles';
import {mainStyle} from './style';
import {safeFirst} from '../../utils/helper/safeArrayAccess';
import { downloadDocument } from '../../commonServices/fileUploadService';

const {width: SCREEN_WIDTH} = Dimensions.get('window');

const MediaGalleryModal = ({visible, onClose, mediaFiles = [], initialIndex = 0}) => {
  const styles = useThemedStyles(mainStyle);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isWebViewVisible, setIsWebViewVisible] = useState(false);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState(null);
  const [isImageViewerVisible, setIsImageViewerVisible] = useState(false);
  const flatListRef = useRef(null);

  const scrollToIndex = useCallback((index) => {
    setTimeout(() => flatListRef.current?.scrollToIndex({index, animated: false}), 100);
  }, []);

  const onViewableItemsChanged = useRef(({viewableItems}) => {
    const firstViewable = safeFirst(viewableItems);
    const index = firstViewable?.index;
    if (index != null) setCurrentIndex(index);
  }).current;

  const viewabilityConfig = useRef({itemVisiblePercentThreshold: 50}).current;

  useEffect(() => {
    if (visible && flatListRef.current && mediaFiles?.length > 0) {
      scrollToIndex(initialIndex);
    }
  }, [visible, initialIndex, mediaFiles?.length, scrollToIndex]);

  const allImageUrls = useMemo(() => 
    mediaFiles.filter(f => f.fileType.startsWith('image/')).map(f => f.fileUrl),
    [mediaFiles]
  );

  const currentMedia = mediaFiles[currentIndex];
  const isCurrentImage = currentMedia?.fileType.startsWith('image/');
  const currentImageIndex = isCurrentImage 
    ? allImageUrls.findIndex(url => url === currentMedia.fileUrl) 
    : 0;

  const handleVideoClick = useCallback((media) => {
    if (Platform.OS === 'ios') {
    const name = media?.fileName || 'video.mp4';
    const mime = media?.fileType || 'video/mp4';
    downloadDocument(media?.fileUrl, name, mime);
    return;
  }
    setSelectedVideoUrl(media?.fileUrl);
    setIsWebViewVisible(true);
  }, []);

  const handleImageClick = useCallback(() => {
    if (isCurrentImage) setIsImageViewerVisible(true);
  }, [isCurrentImage]);

  const handleImageIndexChange = useCallback((index) => {
    const imageUrl = allImageUrls[index];
    if (imageUrl) {
      const newIndex = mediaFiles.findIndex(f => f.fileUrl === imageUrl);
      if (newIndex >= 0) {
        setCurrentIndex(newIndex);
        scrollToIndex(newIndex);
      }
    }
  }, [allImageUrls, mediaFiles, scrollToIndex]);

  const renderMediaItem = useCallback(({item}) => {
    const isImage = item.fileType.startsWith('image/');
    const isVideo = item.fileType.startsWith('video/');

    return (
      <View style={styles.mediaItem}>
        {isImage ? (
          <TouchableOpacity style={styles.imageTouchable} onPress={handleImageClick} activeOpacity={0.9}>
            <Image source={{uri: item.fileUrl}} style={styles.mediaImage} resizeMode="contain" />
          </TouchableOpacity>
        ) : isVideo ? (
          <TouchableOpacity style={styles.videoTouchable} onPress={() => handleVideoClick(item)} activeOpacity={0.8}>
            <View style={styles.downloadButtonContainer}>
              <IconButton icon="download" iconColor="#000" size={40} style={styles.downloadIcon} />
            </View>
            <Text style={styles.videoLabel}>Tap to download</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  }, [styles, handleImageClick, handleVideoClick]);

  if (!visible || !mediaFiles?.length) return null;

  return (
    <>
      <Modal visible={visible} animationType="fade" onRequestClose={onClose} transparent>
        <View style={styles.modalContainer}>
          <View style={[styles.header, Platform.OS === "ios" && { paddingTop: 30 }]}>
            <Text style={styles.counterText}>{currentIndex + 1} / {mediaFiles.length}</Text>
            <IconButton icon="close" onPress={onClose} iconColor="#fff" containerColor="rgba(0,0,0,0.5)" />
          </View>
          <FlatList
            ref={flatListRef}
            data={mediaFiles}
            renderItem={renderMediaItem}
            keyExtractor={(item, index) => `${item._id || item.fileUrl}-${index}`}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={viewabilityConfig}
            getItemLayout={(_, index) => ({length: SCREEN_WIDTH, offset: SCREEN_WIDTH * index, index})}
            initialScrollIndex={initialIndex}
            onScrollToIndexFailed={(info) => scrollToIndex(info.index)}
          />
        </View>
      </Modal>
      <ImageViewing
        images={allImageUrls.map(uri => ({uri}))}
        imageIndex={currentImageIndex >= 0 ? currentImageIndex : 0}
        visible={isImageViewerVisible}
        onRequestClose={() => setIsImageViewerVisible(false)}
        onImageIndexChange={handleImageIndexChange}
      />
      <Modal visible={isWebViewVisible} animationType="slide" onRequestClose={() => {
        setIsWebViewVisible(false);
        setSelectedVideoUrl(null);
      }}>
        <View style={styles.webViewContainer}>
          <View style={styles.webViewHeader}>
            <IconButton icon="close" onPress={() => {
              setIsWebViewVisible(false);
              setSelectedVideoUrl(null);
            }} containerColor="transparent" iconColor="#fff" />
          </View>
          {selectedVideoUrl && (
            <WebView
              source={{uri: selectedVideoUrl}}
              style={styles.webview}
              startInLoadingState
              renderLoading={() => (
                <View style={styles.loaderContainer}>
                  <ActivityIndicator size="large" color="#fff" />
                </View>
              )}
              onShouldStartLoadWithRequest={(request) => {
                // Allow navigation to trigger download
                return true;
              }}
            />
          )}
        </View>
      </Modal>
    </>
  );
};

export default MediaGalleryModal;
