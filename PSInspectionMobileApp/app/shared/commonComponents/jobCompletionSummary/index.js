import React, {useMemo, useState, useEffect} from 'react';
import {View, Text, Image, ScrollView, TouchableWithoutFeedback, SafeAreaView} from 'react-native';
import {useQuery} from '@apollo/client';
import moment from 'moment';
import {Divider, useTheme} from 'react-native-paper';

import CommonAppBarHeader from '../commonAppBarHeader';
import CalendarIcon from '../../../assets/SVG/CalendarIcon';
import TypeIcon from '../../../assets/SVG/TypeIcon';
import ShowImageModal from '../showImageModal';
import VideoPlayerModal from '../videoPlayerModal';
import MediaGalleryModal from '../mediaGalleryModal';
import LoadingScreen from '../loadingScreen';
import useThemedStyles from '../../utils/theme/useThemedStyles';
import {localDateString} from '../../utils/helper/function';
import AllGraphqlConstant from '../../graphQl/allGraphQlConstants';
import mainStyle from './style';
import File from '../fileUpload/file';
import {useSelector} from 'react-redux';
import { downloadDocument } from '../../commonServices/fileUploadService';
import VideoIcon from '../../../assets/SVG/VideoIcon';
import useIsOffline from '../../hooks/useIsOffline';
import {useJobDetails} from '../../database/hooks/useJobDetails';
import {storeJobMedia, getJobMedia, storeJobCompletionId, getJobCompletionId, storeJobChecklist, getJobChecklist} from '../../database/services/jobMediaService';
import {upsertJobsFromGraphQL} from '../../database/services/jobService';
import {safeFirst} from '../../utils/helper/safeArrayAccess';
import componentStyle from '../../../features/job-completion/component/style';

const JobCompletionSummary = ({navigation, route}) => {
  const styleCompletion = useThemedStyles(componentStyle);
  
  const {jobId} = route.params;
  const [modals, setModals] = useState({
    image: false,
    video: false,
    gallery: false,
  });
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageArray, setImageArray] = useState([]);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState(null);
  const [galleryMediaFiles, setGalleryMediaFiles] = useState([]);
  const [galleryInitialIndex, setGalleryInitialIndex] = useState(0);
  const [cachedData, setCachedData] = useState({
    checklist: null,
    completionId: null,
    media: null,
  });

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const theme = useTheme();
  const styles = useThemedStyles(mainStyle);
  const isOffline = useIsOffline();

  // Use WatermelonDB hook for job details
  const {jobDetails: dbJobDetails, loading: jobDetailsLoading} = useJobDetails(jobId);

  // Job details query (for online updates)
  const {data, loading} = useQuery(AllGraphqlConstant.GET_JOB_BY_ID, {
    variables: {id: jobId},
    skip: !jobId || isOffline,
    fetchPolicy: 'network-only',
    onCompleted: async fetchedData => {
      const job = fetchedData?.getjobs?.jobs;
      if (job && !isOffline) {
        await upsertJobsFromGraphQL([job]);
      }
    },
  });

  // Resolve job details - use WatermelonDB when offline, GraphQL when online
  const jobDetails = useMemo(() => {
    if (isOffline) {
      return dbJobDetails;
    }
    return data?.getjobs?.jobs || dbJobDetails;
  }, [isOffline, dbJobDetails, data]);

  // Installation types
  const { data: installationTypeData } = useQuery(AllGraphqlConstant.GET_DESCRIPTION_TYPES, {
    fetchPolicy: 'cache-first',
  });
  const allInstallationType = installationTypeData?.allinstallationTypess?.installationTypess || [];
  const parentTypeName = useMemo(() => 
    jobDetails?.installationType?.name || 
    allInstallationType.find(t => t._id === jobDetails?.installationTypeId)?.name || 
    'Solar Installation',
    [allInstallationType, jobDetails?.installationTypeId, jobDetails?.installationType?.name]
  );

  // Media and completion data
  const { data: mediaData, loading: mediaDataLoading } = useQuery(AllGraphqlConstant.GET_JOB_COMPLETION_MEDIA, {
    variables: { jobId },
    skip: !jobId || isOffline,
    fetchPolicy: 'cache-and-network', // Prefer online data but show cache immediately
    onCompleted: async fetchedData => {
      if (fetchedData?.alljobCompletionMedias && !isOffline) {
        await storeJobMedia(jobId, fetchedData);
        setCachedData(prev => ({...prev, media: fetchedData}));
      }
    },
  });
  const { data: jobCompletionData, loading: jobCompletionLoading } = useQuery(AllGraphqlConstant.GET_ALL_JOB_COMPLETION_DATA, {
    variables: { jobId },
    skip: !jobId || isOffline,
    fetchPolicy: 'cache-and-network', // Prefer online data but show cache immediately
    onCompleted: async fetchedData => {
      const completionId = fetchedData?.alljobCompletions?.jobCompletions?.[
        fetchedData.alljobCompletions.jobCompletions.length - 1
      ]?._id;
      if (completionId && !isOffline) {
        await storeJobCompletionId(jobId, completionId);
        setCachedData(prev => ({...prev, completionId}));
      }
    },
  });
  
  const currentJobInfo = jobCompletionData?.alljobCompletions?.jobCompletions?.[
    jobCompletionData.alljobCompletions.jobCompletions.length - 1
  ];
  
  // Load all cached data when offline
  useEffect(() => {
    if (!isOffline) return;
    const loadCached = async () => {
      try {
        const [media, completionId] = await Promise.all([
          getJobMedia(jobId),
          getJobCompletionId(jobId),
        ]);
        setCachedData(prev => ({
          ...prev,
          media: media || prev.media,
          completionId: completionId || prev.completionId,
        }));
      } catch (err) {
        console.warn('Failed to load cached data:', err);
      }
    };
    loadCached();
  }, [isOffline, jobId]);

  const resolvedMediaData = isOffline ? cachedData.media : mediaData;

  const transformedMedia = useMemo(() => {
    const medias = resolvedMediaData?.alljobCompletionMedias?.jobCompletionMedias || [];
    const grouped = medias.reduce((acc, {docName, mediaFiles, _id, jobId}) => {
      if (!acc[docName]) acc[docName] = {docName, _id, jobId, mediaFiles: []};
      acc[docName].mediaFiles.push(...mediaFiles);
      return acc;
    }, {});
    const allDocuments = Object.values(grouped);
    const isMedia = (file) => file.fileType.startsWith('image/') || file.fileType.startsWith('video/');
    const isDocument = (file) => 
      file.fileType === 'application/pdf' || 
      file.fileType === 'application/msword' || 
      file.fileType.includes('document');
    
    return {
      jobCompletionId: safeFirst(medias)?.jobCompletionId || '',
      mediaDocuments: allDocuments.filter(doc => doc.mediaFiles.some(isMedia)),
      documentFiles: allDocuments.filter(doc => doc.mediaFiles.some(isDocument)),
    };
  }, [resolvedMediaData]);
  
  const jobCompletionId = transformedMedia.jobCompletionId || currentJobInfo?._id || cachedData.completionId;

  // Checklist data
  const {data: checklistData, loading: checklistLoading} = useQuery(AllGraphqlConstant.GET_JOB_COMPLETION_CHECKLIST, {
    variables: {id: jobCompletionId},
    skip: !jobCompletionId || isOffline,
    fetchPolicy: 'cache-first',
    onCompleted: async fetchedData => {
      if (fetchedData?.getjobCompletion?.jobCompletion && jobCompletionId && !isOffline) {
        await storeJobChecklist(jobCompletionId, fetchedData);
        setCachedData(prev => ({...prev, checklist: fetchedData}));
      }
    },
  });

  useEffect(() => {
    if (!isOffline || !jobCompletionId) return;
    const loadChecklist = async () => {
      try {
        const cached = await getJobChecklist(jobCompletionId);
        if (cached) setCachedData(prev => ({...prev, checklist: cached}));
      } catch (err) {
        console.warn('Failed to load checklist:', err);
      }
    };
    loadChecklist();
  }, [isOffline, jobCompletionId]);

  const resolvedChecklistData = isOffline ? cachedData.checklist : checklistData;
  const technicalSpecs = resolvedChecklistData?.getjobCompletion?.jobCompletion?.technicalSpecifications || [];
  const jobCompletionDate = resolvedChecklistData?.getjobCompletion?.jobCompletion?.inspectionCompletedDate;

  // Simpro fields
  const {data: simproData} = useQuery(AllGraphqlConstant.GET_SIMPRO_CUSTOM_FIELDS);
  const fieldKeyToLabelMap = useMemo(() => 
    (simproData?.allsimproCustomFieldss?.simproCustomFieldss || []).reduce((map, {fieldKey, label}) => {
      map[fieldKey] = label;
      return map;
    }, {}),
    [simproData]
  );

  const parseDateSafe = rawDate => {
    const parsed = moment(rawDate, 'MM/DD/YYYY HH:mm:ss', true);
    return parsed.isValid() ? parsed : null;
  };

  // Media handlers
  const handleImageClick = (mediaFiles, clickedImageUrl) => {
    const imageFiles = mediaFiles.filter(f => f.fileType.startsWith('image/'));
    setImageArray(imageFiles.map(f => f.fileUrl));
    setSelectedImage(clickedImageUrl);
    setModals(prev => ({...prev, image: true}));
  };

  const handleMediaClick = (allMediaFiles, index) => {
    setGalleryMediaFiles(allMediaFiles);
    setGalleryInitialIndex(index);
    setModals(prev => ({...prev, gallery: true}));
  };

  const handleViewAllClick = (allMediaFiles) => {
    handleMediaClick(allMediaFiles, 3);
  };

  const JobInfoItem = ({icon, label, value}) => (
    <View style={styles.iconMain}>
      {icon}
      <View style={styles.spacing}>
        <Text style={styles.iconLabel}>{label}</Text>
        <Text style={styles.iconValue}>{value}</Text>
      </View>
    </View>
  );

  const isLoading = !isOffline && [jobDetailsLoading, mediaDataLoading, checklistLoading, !transformedMedia?.documentFiles, jobCompletionLoading].some(Boolean);

  if (modals.image) {
    return (
      <ShowImageModal
        showModal={modals.image}
        setModal={(val) => setModals(prev => ({...prev, image: val}))}
        selectedImage={selectedImage}
        allImages={imageArray}
      />
    );
  }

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
  
  return (
    <SafeAreaView style={styles.flex1}>
      <CommonAppBarHeader
        navigation={navigation}
        showShadow
        title="Job Completion Details"
        callback={() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
          } else {
            navigation.reset({
              index: 0,
              routes: [{name: 'HomeTab', params: {screen: 'JobDetails', params: {jobId: jobId}}}],
            });
          }
        }}
      />
      {/* {backgroundTask && (
        <View style={styleCompletion.progressCard}>
          <View style={styleCompletion.progressHeader}>
            <Text style={styleCompletion.progressTitle}>{isStatusOnlyTask ? 'Simpro status sync' : 'Simpro upload'}</Text>
            {!isStatusOnlyTask && (
              <Text style={styleCompletion.progressSubtitle}>
                {backgroundTask?.processedFiles}/{backgroundTask?.totalFiles}
              </Text>
            )}
          </View>
          {!isStatusOnlyTask && backgroundTask.totalFiles > 0 && (
                        <View style={styleCompletion.progressBarTrack}>
                          <View
                            style={[
                              styleCompletion.progressBarFill,
                              {width: `${progressWidth}%`},
                            ]}
                          />
                        </View>
                      )}
          <Text style={styleCompletion.progressHint}>{backgroundStatusText}</Text>
        </View>
      )} */}
      {isLoading ? (
        <LoadingScreen />
      ) : (
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.labelSmall}>{translations?.textJobTitle}</Text>
            <Text style={styles.jobTitle}>{jobDetails?.name}</Text>
            <Text style={styles.labelSmall}>{translations?.jobId}</Text>
            <Text style={styles.jobId}>{jobDetails?.customJobId}</Text>

            <View style={styles.rowBetween}>
              <JobInfoItem
                icon={<TypeIcon color={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor} />}
                label="Installation Type"
                value={parentTypeName || 'Solar Installation'}
              />
              {jobCompletionDate && (
                <JobInfoItem
                  icon={<CalendarIcon isSmall color={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor} />}
                  label="Completion Date"
                  value={resolvedChecklistData && localDateString(parseDateSafe(jobCompletionDate))}
                />
              )}
            </View>
          </View>

          {!!technicalSpecs?.length && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>{translations?.technicalSpecification}</Text>
              {technicalSpecs?.map((item, idx) => (
                <View key={idx} style={styles.specItem}>
                  <Text style={styles.specLabel}>{fieldKeyToLabelMap[item?.fieldKey] || item?.fieldKey}</Text>
                  <Text style={styles.specValue}>{item?.value}</Text>
                </View>
              ))}
              {transformedMedia?.documentFiles?.length > 0 && (
                <File
                  file={safeFirst(safeFirst(transformedMedia?.documentFiles)?.mediaFiles)}
                  callback={() => handleDelete(license, doc)}
                  textStyle={{color: theme.colors.blackColor}}
                  isOpenIcon={true}
                  isRemoveNeeded={false}
                  containerStyle={{
                    height: 60,
                  }}
                  isDownloadNeeded={true}
                  iconSize={20}
                  handleDownload={() => {
                    downloadDocument(
                      safeFirst(safeFirst(transformedMedia?.documentFiles)?.mediaFiles)?.fileUrl,
                      safeFirst(safeFirst(transformedMedia?.documentFiles)?.mediaFiles)?.fileName,
                    );
                  }}
                />
              )}
            </View>
          )}

          {!!transformedMedia.mediaDocuments?.length ? (
            <View style={styles.card}>
              <Text style={[styles.sectionTitle, {marginBottom: 12}]}>{'Uploaded Media'}</Text>
              {transformedMedia.mediaDocuments.map((doc, idx) => (
                <View key={idx} style={styles.photoBox}>
                  <Text style={styles.photoCategory}>{doc.docName}</Text>
                  <Divider style={{height: 1, color: theme.colors.gray1}} />
                  {doc?.mediaFiles?.length ? (
                    <View style={styles.photoRow}>
                      {doc?.mediaFiles?.slice(0, 4)?.map((media, i) => {
                        const isLastVisible = i === 3 && doc?.mediaFiles?.length > 4;
                        const isVideo = media.fileType.startsWith('video/');
                        const isImage = media.fileType.startsWith('image/');

                        return (
                          <TouchableWithoutFeedback
                            key={i}
                            onPress={() =>
                              isLastVisible ? handleViewAllClick(doc?.mediaFiles) : handleMediaClick(doc?.mediaFiles, i)
                            }>
                            <View style={styles.thumbnailWrapper}>
                              {isImage ? (
                                <Image source={{uri: media.fileUrl}} style={styles.photoThumbnail} />
                              ) : isVideo ? (
                                <>
                                  <View style={styles.videoThumbnailContainer}>
                                    <VideoIcon color={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor} />
                                  </View>
                                </>
                              ) : null}
                              {isLastVisible && (
                                <View style={styles.overlay}>
                                  <Text style={styles.overlayText}>+{doc?.mediaFiles?.length - 3}</Text>
                                </View>
                              )}
                            </View>
                          </TouchableWithoutFeedback>
                        );
                      })}
                    </View>
                  ) : (
                    <Text style={styles.noPhotoText}>{translations?.noPhotouploaded}</Text>
                  )}
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.card}>
              <Text style={[styles.sectionTitle, {marginBottom: 12}]}>{'Uploaded Media'}</Text>
              <Text style={styles.noPhotoText}>{'No media available'}</Text>
            </View>
          )}

          <VideoPlayerModal
            visible={modals.video}
            onClose={() => {
              setModals(prev => ({...prev, video: false}));
              setSelectedVideoUrl(null);
            }}
            videoUrl={selectedVideoUrl}
          />

          <MediaGalleryModal
            visible={modals.gallery}
            onClose={() => {
              setModals(prev => ({...prev, gallery: false}));
              setGalleryMediaFiles([]);
              setGalleryInitialIndex(0);
            }}
            mediaFiles={galleryMediaFiles}
            initialIndex={galleryInitialIndex}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default JobCompletionSummary;
