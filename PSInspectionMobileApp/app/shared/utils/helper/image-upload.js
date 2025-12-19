import {Alert} from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';

class MediaSelectionError extends Error {
  constructor(message, type) {
    super(message);
    this.name = 'MediaSelectionError';
    this.type = type;
  }
}

class MediaSelectionService {
  #VALID_SOURCES = ['camera', 'gallery'];
  #VALID_MEDIA_TYPES = ['image', 'video', 'any'];
  #MAX_IMAGES = 3;
  #MAX_FILE_SIZE_MB = 250 * 1024 * 1024; // 250 MB in bytes

  constructor() {
    // Instance initialization if needed
  }

  /**
   * Validate input parameters
   * @param {string} source - Media source
   * @param {string} mediaType - Type of media
   * @throws {MediaSelectionError} If parameters are invalid
   */
  #validateParams(source, mediaType) {
    if (!this.#VALID_SOURCES.includes(source)) {
      throw new MediaSelectionError(
        `Invalid source: ${source}. Must be one of ${this.#VALID_SOURCES.join(', ')}`,
        'INVALID_SOURCE',
      );
    }

    if (!this.#VALID_MEDIA_TYPES.includes(mediaType)) {
      throw new MediaSelectionError(
        `Invalid mediaType: ${mediaType}. Must be one of ${this.#VALID_MEDIA_TYPES.join(', ')}`,
        'INVALID_MEDIA_TYPE',
      );
    }
  }

  /**
   * Prompt user to choose between image or video
   * @returns {Promise<string>} Chosen media type
   */
  #promptMediaType() {
    return new Promise((resolve, reject) => {
      Alert.alert(
        'Select Media Type',
        'Do you want to capture an image?',
        [
          {
            text: 'Image',
            onPress: () => resolve('photo'),
          },
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => reject(new MediaSelectionError('User cancelled', 'USER_CANCELLED')),
          },
        ],
        {cancelable: true},
      );
    });
  }

  /**
   * Validate file size against maximum allowed size
   * @param {Array|Object} files - Files to check
   * @returns {boolean} Whether files are within size limit
   */
  #validateFileSize(files) {
    const validateSingleFile = file => {
      if (file.size > this.#MAX_FILE_SIZE_MB) {
        Alert.alert('Error', 'File size exceeds the 250 MB limit.');
        return false;
      }
      return true;
    };

    if (Array.isArray(files)) {
      return files.every(validateSingleFile);
    }

    return validateSingleFile(files);
  }

  /**
   * Handle media selection from camera or gallery
   * @param {Object} options - Selection options
   * @returns {Promise<Object|Array>} Selected media
   */
  async handleMediaSelection({source = 'gallery', mediaType = 'any', multiple = false, maxImages = this.#MAX_IMAGES}) {
    try {
      // Validate input parameters
      this.#validateParams(source, mediaType);

      // Handle camera source
      if (source === 'camera') {
        // Prompt for media type if 'any' is selected
        if (mediaType === 'any') {
          mediaType = await this.#promptMediaType();
        }

        // Capture media from camera
        const capturedMedia = await ImagePicker.openCamera({
          mediaType,
          compressImageMaxWidth: 1000,
          compressImageMaxHeight: 1000,
          compressImageQuality: 0.8,
        });

        // Validate file size
        if (!this.#validateFileSize(capturedMedia)) {
          return null;
        }

        return capturedMedia;
      }

      // Handle gallery source
      if (source === 'gallery') {
        // Select media from gallery
        const selectedMedia = await ImagePicker.openPicker({
          mediaType: mediaType === 'any' ? 'any' : mediaType,
          multiple,
          compressImageMaxWidth: 1000,
          compressImageMaxHeight: 1000,
          compressImageQuality: 0.8,
        });

        // Validate number of selected images
        if (Array.isArray(selectedMedia) && selectedMedia.length > maxImages) {
          Alert.alert('Error', `You can only select up to ${maxImages} images.`);
          return null;
        }

        // Validate file size
        if (!this.#validateFileSize(selectedMedia)) {
          return null;
        }

        return selectedMedia;
      }
    } catch (error) {
      // Handle specific error types
      if (error instanceof MediaSelectionError) {
        switch (error.type) {
          case 'USER_CANCELLED':
            console.log('Media selection cancelled by user');
            break;
          case 'INVALID_SOURCE':
          case 'INVALID_MEDIA_TYPE':
            console.error(error.message);
            break;
          default:
            console.error('Unexpected media selection error', error);
        }
      } else {
        console.error('Unexpected error in media selection', error);
      }

      throw error;
    }
  }
}

// Export an instance of the service
export const mediaSelectionService = new MediaSelectionService();

// Export the class itself if needed
export default MediaSelectionService;
