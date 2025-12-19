import React, {useMemo, useRef, useState} from 'react';
import {View, Text, FlatList, Image, TouchableOpacity, ScrollView, Modal, SafeAreaView, Alert} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import {Button, useTheme} from 'react-native-paper';
import {useDispatch, useSelector, useStore} from 'react-redux';
import CommonAppBarHeader from '../../../shared/commonComponents/commonAppBarHeader';
import {mediaSelectionService} from '../../../shared/utils/helper/image-upload';
import CameraIcon from '../../../assets/SVG/CameraIcon';
import VideoIcon from '../../../assets/SVG/VideoIcon';
import GalleryIcon from '../../../assets/SVG/GalleryIcon';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import componentStyle from './style';
import {getCurrentLocation} from '../../../shared/utils/helper/permissions';
import CloseIcon from '../../../assets/SVG/CloseIcon';
import {addPhotos, removePhoto} from '../../../shared/store/slices/jobCompletionImagesSlice';
import {useToast} from 'react-native-toast-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoadingScreen from '../../../shared/commonComponents/loadingScreen';
import branch from 'react-native-branch';
import {useSendEmailMutation} from '../../../shared/api/authServices';
import { queueJobUpload } from '../../../shared/store/slices/jobUploadQueueSlice';
import JobCompletionServices from '../../../shared/utils/helper/JobCompletionServices';
import useManualOfflineMode from '../../../shared/hooks/useManualOfflineMode';
import { safeFirst } from '../../../shared/utils/helper/safeArrayAccess';
import MediaPickerSheet from '../../../shared/commonComponents/mediaPickerSheet';
import JobCompletionBackgroundWorker from '../../../shared/utils/helper/JobCompletionBackgroundWorker';

const photoCategories = [
  'Solar array',
  'Battery',
  'Main switchboard or sub-boards (with labeling)',
  'Meter and address',
  'Escutcheon panel off',
  'Site map',
  'Inverter (with AC isolator cover off, if applicable)',
  'Other relevant photos',
];

const PhotoUploadList = ({navigation, route}) => {
  const {jobId, jobData} = route.params;
  const [isLoading, setLoader] = useState(false);
  const sheetRef = useRef(null);

  const styles = useThemedStyles(componentStyle);
  const theme = useTheme();
  const dispatch = useDispatch();
  const [activeCategory, setActiveCategory] = useState(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerCategory, setPickerCategory] = useState(null);
  const toast = useToast();
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const {isManualOffline} = useManualOfflineMode();

  const [sendEmail, {isLoading: loginLoading}] = useSendEmailMutation();

  const photos = useSelector(state => state?.jobCompletionImages[jobId] || {});
  const savedForm = useSelector(state => state?.jobCompletionChecklist?.[jobId] || {});
  const backgroundTask = useSelector(state => state?.jobCompletionBackground?.tasks?.[jobId]);
  const isStatusOnlyTask = Boolean(backgroundTask?.statusOnly);

  const backgroundStatusText = useMemo(() => {
    if (!backgroundTask) {
      return '';
    }
    if (isStatusOnlyTask) {
      switch (backgroundTask.status) {
        case 'running':
          return 'Finalising job status in Simpro...';
        case 'retrying':
          return 'Waiting for connection to update Simpro status.';
        case 'waiting':
          return 'Offline. Will update Simpro status when back online.';
        case 'failed':
          return backgroundTask.lastError || 'Could not update status. Retry from Job Details when online.';
        case 'completed':
          return 'Job status updated.';
        default:
          return 'Sync queued. Will update job status shortly.';
      }
    }
    switch (backgroundTask.status) {
      case 'running':
        return 'Uploading media to Simpro...';
      case 'retrying':
        return 'Connection unstable. Retrying upload.';
      case 'waiting':
        return 'Offline. We will resume uploads automatically.';
      case 'failed':
        return backgroundTask.lastError || 'Upload failed. Please retry from Job Details.';
      case 'completed':
        return 'Upload finished.';
        default:
          return 'Queued for upload...';
      }
  }, [backgroundTask, isStatusOnlyTask]);

  const backgroundProgress = useMemo(() => {
    if (isStatusOnlyTask) {
      return 0;
    }
    const total = backgroundTask?.totalFiles || 0;
    const processed = backgroundTask?.processedFiles || 0;
    if (!total || total <= 0) {
      return 0;
    }
    return Math.min(1, processed / total);
  }, [backgroundTask, isStatusOnlyTask]);

  const progressWidth = useMemo(() => {
    if (!backgroundTask || isStatusOnlyTask) {
      return 0;
    }
    if (backgroundProgress <= 0) {
      return 0;
    }
    return Math.max(5, Math.floor(backgroundProgress * 100));
  }, [backgroundProgress, backgroundTask, isStatusOnlyTask]);

  const handleTakeAction = async (option, category, isImage = true) => {
    try {
      const mediaSelectionResponse = await mediaSelectionService.handleMediaSelection({
        source: option,
        multiple: option !== 'camera',
        maxImages: 5,
        mediaType: isImage ? 'image' : 'video',
      });
      if (!mediaSelectionResponse) return;

      let location = null;
      try {
        location = await getCurrentLocation();
      } catch (locationError) {
        
      }

      const withGeo = (Array.isArray(mediaSelectionResponse) ? mediaSelectionResponse : [mediaSelectionResponse]).map(
        photo => ({
          ...photo,
          ...(location && {
            geo: {
              latitude: location.latitude,
              longitude: location.longitude,
            },
          }),
        }),
      );

      dispatch(addPhotos({jobId, category, photos: withGeo}));
    } catch (err) {}
  };

  const handleDeletePhoto = (category, index) => {
    const photo = photos[category]?.[index];
    if (!photo) return;
    dispatch(removePhoto({jobId, category, photoPath: photo.path}));
  };

  const renderItem = ({item}) => {
    const images = photos[item] || [];

    return (
      <View style={styles.card}>
        {/* <Text style={styles.title}>{item} {item !== "Photo of the defect (if applicable)" && "*"}</Text>
         */}
        <Text style={styles.title}>{item}</Text>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            onPress={() => handleTakeAction('gallery', item)}
            style={[styles.actionButton, styles.upload]}>
            <GalleryIcon color={ theme.colors.whiteColor} />
            <Text style={styles.actionText}>{translations?.uploadPhoto}</Text>
          </TouchableOpacity>
          <Text style={{color: theme.colors.gray1}}> OR </Text>
          <TouchableOpacity
            onPress={() => {
              setPickerCategory(item);
              // setPickerVisible(true);
               sheetRef.current?.present();
            }}
            style={[styles.actionButton, styles.capture]}>
            <CameraIcon color={theme.colors.whiteColor} />
            <Text style={styles.actionText}>{translations?.takePhotos}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.imageRow}>
          {images.slice(0, 3).map((img, idx) => (
            <View key={idx} style={styles.buttonMain}>
              {img?.mime === "image/jpeg" ?
                <Image source={{ uri: img.path }} style={styles.image} /> :
                (
                  <View style={styles.mainView}>
                    <VideoIcon color={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor} />
                  </View>
                )
              }
              <TouchableOpacity style={styles.buttonWrap} onPress={() => handleDeletePhoto(item, idx)}>
                <CloseIcon />
              </TouchableOpacity>
            </View>
          ))}
          {images.length > 3 && (
            <TouchableOpacity style={[styles.moreBox, styles.image]} onPress={() => setActiveCategory(item)}>
              <Text style={styles.moreText}>+{images.length - 3}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const handleJobCompletionMail = async () => {
    try {
      let customerName = jobData?.customerData?.profile?.firstName || jobData?.customerData?.profile?.lastName ? `${jobData?.customerData?.profile?.firstName ?? ""} ${jobData?.customerData?.profile?.lastName ?? ""}` : jobData?.customerData?.profile?.name ? jobData?.customerData?.profile?.name ?? "" : jobData?.customerData?.companyData?.name ?? "" ;

      const firstEmail = safeFirst(jobData?.customerData?.emails);
      let customerEmail = firstEmail?.address;
      let endPoint = `JobCompletionSummary/${customerEmail}`;
      let branchUniversalObject = await branch.createBranchUniversalObject(endPoint, {
        title: 'Job Completed Report',
        contentDescription: 'Congratulations! You can now access your completed job report using this link.',
        contentMetadata: {
          customMetadata: {
            screen: 'JobCompletionSummary',
            value: customerEmail,
            jobId,
          },
        },
      });

      let linkProperties = {
        feature: 'sharing',
        channel: 'facebook',
        campaign: 'content_campaign',
      };

      let controlParams = {
        // $desktop_url: 'https://www.psinspection/',
        // $fallback_url: 'https://www.psinspection/set-password', // fallback for browsers or unsupported devices

        // For development, use URI schemes (deep links)
        $android_deeplink_path: 'psinspection://JobCompletionSummary', // custom scheme for Android
        $ios_deeplink_path: 'psinspection://JobCompletionSummary', // custom scheme for iOS

        $ios_url: 'psinspection://JobCompletionSummary',
        $android_url: 'psinspection://JobCompletionSummary',

        custom: 'data',
      };

      let {url} = await branchUniversalObject.generateShortUrl(linkProperties, controlParams);

      let response = await sendEmail({
        email: firstEmail?.address,
        params: {
          customerName: `${customerName}`,
          jobName: jobData?.name,
          jobReportUrl: url,
        },
        identifier: 'job-completion-customer',
      }).unwrap();

      if (response.status === 'ok') {
        return true;
      }
    } catch (error) {
      throw error;
    }
  };

  const handleSubmitConfirmation = async () => {
    Alert.alert(
      "Confirm Submission",
      "Are you sure you want to submit this job?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        { text: "Yes", onPress: submitJobData },
      ],
      { cancelable: false }
    );
  };

  const submitJobData = async () => {
    const userId = await AsyncStorage.getItem('userId');
    const token = await AsyncStorage.getItem('userToken');

    // // 🔍 Check each category has at least 1 photo
    // const optionalCategories = ['Photo of the defect (if applicable)'];

    // const missingCategories = photoCategories?.filter(category => {
    //   if (optionalCategories.includes(category)) return false;
    //   const images = photos?.[category] || [];
    //   return images.length === 0;
    // });

    // if (missingCategories.length > 0) {
    //   toast.show('Please upload at least one photo for every mandatory category.', {type: 'danger'});
    //   return;
    // }

    const netState = await NetInfo.fetch();
    const isOffline = isManualOffline || !netState.isConnected;

    if (isOffline) {
      dispatch(
        queueJobUpload({
          jobId,
          checklistData: savedForm,
          photoData: photos,
          jobData,
        }),
      );
      toast.show(
        isManualOffline
          ? 'Offline Mode is enabled. We’ll submit your job completion data when you go online.'
          : 'You’re offline. We’ll submit your job completion data when back online.',
        {
          type: 'warning',
          placement: 'top',
        },
      );
      
      navigation.reset({
        index: 0,
        routes: [{name: 'HomeTab', params: {screen: 'JobDetails', params: {jobId: jobData?._id}}}],
      });
      // handleJobCompletionMail();
      return;
    }

    try {
      setLoader(true);
      // 🛰️ Submit your actual job completion API
      
      const result = await JobCompletionServices.handleJobCompletion({
        checklistData: savedForm,
        photoData: photos,
        jobData,
        userId,
        token,
      });

      if (result.success) {
        if (result.backgroundTask) {
          await JobCompletionBackgroundWorker.enqueueTask(result.backgroundTask);
          toast.show('Checklist saved. Media continues uploading in the background.', {
            type: 'success',
            placement: 'top',
          });
        } else {
          toast.show('Job submitted successfully.', {type: 'success', placement: 'top'});
        }
        navigation.reset({
          index: 0,
          routes: [{name: 'HomeTab', params: {screen: 'JobDetails', params: {jobId: jobData?._id}}}],
        });
        // handleJobCompletionMail();
        setLoader(false);
      }
    } catch (error) {
      const firstError = safeFirst(error?.response?.data?.errors);
      const message =
        firstError?.message ||
        error?.response?.data?.message ||
        error?.data?.message ||
        error?.message ||
        (typeof error === 'string' ? error : JSON.stringify(error));
      const networkErrorMessage =  (typeof error === 'string' ? error : JSON.stringify(error));

      dispatch(
        queueJobUpload({
          jobId,
          checklistData: savedForm,
          photoData: photos,
          jobData,
        }),
      );

      setLoader(false);

      const latestNetState = await NetInfo.fetch();
      const droppedConnection = isManualOffline || !latestNetState?.isConnected;

      if (droppedConnection || networkErrorMessage === "Network Error") {
        toast.show('Connection dropped. We saved everything and will finish the upload in the background.', {
          type: 'warning',
          placement: 'top',
        });
        navigation.reset({
          index: 0,
          routes: [{name: 'HomeTab', params: {screen: 'JobDetails', params: {jobId: jobData?._id}}}],
        });
      } else {
        toast.show(message, {
          type: 'danger',
          placement: 'top',
        });
      }
    }
  };

  return (
    <SafeAreaView style={{flex: 1}}>
      <CommonAppBarHeader
        navigation={navigation}
        showShadow
        title={translations?.JobCompletionDetails}
        disable={isLoading}
      />

      {isLoading || loginLoading ? (
        <LoadingScreen />
      ) : (
        <View style={styles.container}>
          <ScrollView
            contentContainerStyle={styles.scrollArea}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}>
            <View style={styles.contentWrapper}>
              <Text style={styles.sectionTitle}>{translations?.uploadPhoto}</Text>
              <Text style={styles.description}>{translations?.allowPhotos}</Text>
              <Text style={styles.note}>{translations?.maxPhotoSize}</Text>
            </View>

            <FlatList
              data={photoCategories}
              keyExtractor={item => item}
              renderItem={renderItem}
              scrollEnabled={false}
            />

            {backgroundTask && (
              <View style={styles.progressCard}>
                <View style={styles.progressHeader}>
                  <Text style={styles.progressTitle}>
                    {isStatusOnlyTask ? 'Simpro status sync' : 'Simpro upload'}
                  </Text>
                  {!isStatusOnlyTask && (
                    <Text style={styles.progressSubtitle}>
                      {backgroundTask.processedFiles}/{backgroundTask.totalFiles}
                    </Text>
                  )}
                </View>
                {/* {!isStatusOnlyTask && backgroundTask.totalFiles > 0 && (
                  <View style={styles.progressBarTrack}>
                    <View
                      style={[
                        styles.progressBarFill,
                        {width: `${progressWidth}%`},
                      ]}
                    />
                  </View>
                )} */}
                <Text style={styles.progressHint}>{backgroundStatusText}</Text>
              </View>
            )}
            <View style={styles.footer}>
              <Button
                mode="contained"
                onPress={handleSubmitConfirmation}
                style={styles.submitButton}
                labelStyle={styles.btnLabel}
                compact={true}
                loading={isLoading}>
                {translations?.submit}
              </Button>
            </View>
          </ScrollView>
        </View>
      )}

      <Modal
        visible={!!activeCategory}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setActiveCategory(null)}>
        <View style={styles.mainContainer}>
          <Text style={styles.textStyle}>{activeCategory}</Text>
          <ScrollView contentContainerStyle={{paddingBottom: 20}}>
            <View style={styles.flexBox}>
              {(photos[activeCategory] || []).map((img, index) => (
                <View key={index} style={styles.imageWrap}>
                  <Image source={{uri: img.path}} style={styles.imageStyle} resizeMode="cover" />
                  <TouchableOpacity
                    style={styles.closeIconWrap}
                    onPress={() => handleDeletePhoto(activeCategory, index)}>
                    <CloseIcon />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </ScrollView>

          <Button
            mode="contained"
            onPress={() => setActiveCategory(null)}
            style={styles.btnStyle}
            labelStyle={styles.btnLabel}
            compact={true}>
            {translations?.close}
          </Button>
        </View>
      </Modal>
      {/* Centered picker modal for selecting capture type (photo / video / gallery) */}
      <MediaPickerSheet
        sheetRef={sheetRef}
        onClose={() => sheetRef.current?.close()}
        onTakePhoto={() => {
          // sheetRef.current?.close();
          sheetRef?.current?.dismiss()
          setTimeout(() => {
            handleTakeAction('camera', pickerCategory, true);
          }, 300); // still needed!
        }}
        onTakeVideo={() => {
          // sheetRef.current?.close();
          sheetRef?.current?.dismiss()
          setTimeout(() => {
            handleTakeAction('camera', pickerCategory, false);
          }, 300);
        }}
      />
    </SafeAreaView>
  );
};

export default PhotoUploadList;
