import {ApolloError, useMutation, useQuery} from '@apollo/client';
import {useToast} from 'react-native-toast-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

import AllGraphqlConstant from '../../../shared/graphQl/allGraphQlConstants';
import {useSendNotificationMutation, useUploadFileMutation} from '../../../shared/api/authServices';
import {useSelector} from 'react-redux';

export default function useCreateJob({navigation}) {
  const toast = useToast();
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  // Queries
  const {data: counterApiResponse, loading: getAllCounterLoading} = useQuery(AllGraphqlConstant.GET_ALL_COUNTERS);

  // Mutations
  const [createJob, {loading: createJobLoading}] = useMutation(AllGraphqlConstant.CREATE_JOB_MUTATION);
  const [createMedia, {loading: createMediaLoading}] = useMutation(AllGraphqlConstant.CREATE_MEDIA_MUTATION);
  const [createJobMedia, {loading: createJobMediaLoading}] = useMutation(AllGraphqlConstant.CREATE_JOB_MEDIA_MUTATION);
  const [createCounter, {loading: createCounterLoading}] = useMutation(AllGraphqlConstant.CREATE_COUNTER_MUTATION);
  const [updateCounter, {loading: updateCounterLoading}] = useMutation(AllGraphqlConstant.UPDATE_COUNTER_MUTATION);
  const [uploadFile, {isLoading: uploadFileLoading}] = useUploadFileMutation();
  const [sendNotification, {isLoading: SendNotificationLoading}] = useSendNotificationMutation();

  const isLoading = [
    getAllCounterLoading,
    createJobLoading,
    createMediaLoading,
    createJobMediaLoading,
    uploadFileLoading,
    createCounterLoading,
    updateCounterLoading,
    SendNotificationLoading,
  ].some(Boolean);

  const allCounters = counterApiResponse?.allcounters?.counters ?? [];

  const uploadPhoto = async (photo, token) => {
    try {
      const formData = new FormData();
      formData.append('file', {uri: photo.path, type: photo.mime, name: photo.filename});

      const response = await uploadFile({body: formData, token});
      return response?.data;
    } catch (error) {
      console.error('%c Line:43 🍌 error', 'color:#fca650', error);
      throw error;
    }
  };

  const createMediaEntry = (fileData, userId) =>
    createMedia({
      variables: {
        media: {
          fileExtension: fileData?.data?.extension,
          fileName: fileData?.data?.fileName,
          key: fileData?.data?.key,
          fileUrl: fileData?.data?.location,
          fileType: fileData?.data?.mimetype,
          fileSize: String(fileData?.data?.size),
          createdById: userId,
        },
      },
    }).then(res => res?.data?.createmedia?.media);

  const getNextJobCounter = async () => {
    // Check if counter exists
    const jobsCounter = allCounters?.find(counter => counter?.key === 'Jobs');

    if (jobsCounter) {
      // Update existing counter
      const updateCounterResponse = await updateCounter({
        variables: {
          id: jobsCounter._id,
          updates: {count_INC: 1},
        },
      });

      return updateCounterResponse?.data?.updatecounter?.counter?.count;
    } else {
      // Create new counter
      const createCounterResponse = await createCounter({
        variables: {
          counter: {
            count: 1,
            key: 'Jobs',
          },
        },
      });

      return createCounterResponse?.data?.createcounter?.counter?.count;
    }
  };

  const createJobEntry = async (data, userId, counterValue) => {
    const currentTypeId = data?.jobDescription?.child?.id ? data?.jobDescription?.child?.id : data?.jobDescription?.parent?.id;
    try {
      const payload = {
        input: {
          name: data.jobTitle,
          jobTypeId: String(data?.jobType?.id),
          // description: data.jobDescription,
          installationTypeId: currentTypeId,
          dateIssued: data.inspectionDate,
          preferredStartTime: data.inspectionStartTime,
          preferredEndTime: data.inspectionEndTime,
          dueDate: data.inspectionCompletionTime,
          customerId: userId,
          notes: data.additionalNotes ?? '',
          status: 'Pending',
          customJobId: `PSJOB-${counterValue ?? 1}`,
          workOrderNo: String(data?.workOrderNumber) ?? '',
        },
      };
      const response = await createJob({
        variables: payload,
      });

      return response?.data?.createjobs?.jobs;
    } catch (error) {
      throw error;
    }
  };

  const associateMediaWithJob = async (jobId, mediaIds, userId) => {
    try {
      return await createJobMedia({
        variables: {
          jobMedia: {
            jobId,
            mediaIds,
            status: 'uploaded',
            createdById: userId,
          },
        },
        refetchQueries: [
          {query: AllGraphqlConstant.GET_JOB_QUERY, variables: {id: jobId}},
          {query: AllGraphqlConstant.GET_JOB_MEDIA_QUERY, variables: {jobId}},
        ],
      });
    } catch (error) {
      console.error('Error associating media with job:', error);
      throw error;
    }
  };

  const handleCreateJob = async (data, userId, token) => {
    try {
      // Get or create counter for job ID
      const counterValue = await getNextJobCounter();

      // Create the job entry
      const jobResponse = await createJobEntry(data, userId, counterValue);
      const jobId = jobResponse?._id;
      const siteId = jobResponse?.siteId;

      if (!jobId) {
        throw new Error('Failed to create job: No job ID returned');
      }

      // 🔄 Handle Photos and Documents if provided
      if (data?.photos?.length > 0 || data?.documents?.length > 0) {
        // 🚀 1️⃣ Combine Photos and Documents into a single array
        const combinedMedia = [
          ...(data?.photos ?? []).map(photo => ({...photo, type: 'photo'})),
          ...(data?.documents ?? []).map(document => ({...document, type: 'document'})),
        ];

        // 🚀 2️⃣ Upload all media files
        const mediaData = await Promise.all(combinedMedia.map(media => uploadPhoto(media, token)));

        // 🚀 3️⃣ Create media entries for all uploaded files
        const mediaEntries = await Promise.all(mediaData.map(fileData => createMediaEntry(fileData, userId)));

        // 🚀 4️⃣ Extract all IDs from the created media entries
        const mediaIds = mediaEntries.map(media => media?._id);

        // 🚀 5️⃣ Associate all media with the job
        await associateMediaWithJob(jobId, mediaIds, userId);
      }

      return {jobId, siteId};
    } catch (error) {
      throw error;
    }
  };

  const getAuthData = async () => ({
    userId: await AsyncStorage.getItem('userId'),
    token: await AsyncStorage.getItem('userToken'),
  });

  const onSubmit = async data => {
    try {
      const {userId, token} = await getAuthData();

      if (!userId || !token) {
        throw new Error('Authentication data not found');
      }

      const {jobId, siteId} = await handleCreateJob(data, userId, token);
      toast.show(translations?.jobCreated, {type: 'success', placement: 'top'});
      const payload = {notificationFor: 'job', data: {notificationName: 'jobCreation', jobId: jobId}};
      await sendNotification(payload).unwrap();
      navigation.navigate('CreateJobTab', {screen: 'SiteList', params: {jobId: jobId, siteId}});
    } catch (error) {
      toast.show(error instanceof ApolloError ? error.message : 'Failed', {type: 'danger', placement: 'top'});
    }
  };

  return {
    isLoading,
    onSubmit,
  };
}
