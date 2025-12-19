import {useContext, useRef} from 'react';

import {ApolloError, useMutation, useQuery} from '@apollo/client';
import {useToast} from 'react-native-toast-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

import AllGraphqlConstant from '../../../shared/graphQl/allGraphQlConstants';
import {useRemoveFileFromS3Mutation, useUploadFileMutation} from '../../../shared/api/authServices';
import {ThemeContext} from '../../../shared/utils/theme/themeContext';
import { useSelector } from 'react-redux';
import { safeFirst } from '../../../shared/utils/helper/safeArrayAccess';

export default function useJobManagement(jobId, navigation) {
  const toast = useToast();
  const originalMediaIdsRef = useRef([]);
  const originalMediaKeysRef = useRef([]);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
    const translations =  rawTranslations[appLanguage];

  // Queries
  const {
    data: jobData,
    loading: jobDataLoading,
    refetch: refetchJobData,
  } = useQuery(AllGraphqlConstant.GET_JOB_BY_ID, {variables: {id: jobId}, skip: !jobId});
  const {
    data: jobMedia,
    loading: jobMediaLoading,
    refetch: refetchJobMedia,
  } = useQuery(AllGraphqlConstant.GET_JOB_MEDIA_QUERY, {variables: {jobId}, skip: !jobId});

  // Mutations
  const [createJob, {loading: createJobLoading}] = useMutation(AllGraphqlConstant.CREATE_JOB_MUTATION);
  const [createMedia, {loading: createMediaLoading}] = useMutation(AllGraphqlConstant.CREATE_MEDIA_MUTATION);
  const [createJobMedia, {loading: createJobMediaLoading}] = useMutation(AllGraphqlConstant.CREATE_JOB_MEDIA_MUTATION, {
    refetchQueries: [
      {query: AllGraphqlConstant.GET_JOB_BY_ID, variables: {id: jobId}},
      {query: AllGraphqlConstant.GET_JOB_MEDIA_QUERY, variables: {jobId}},
    ],
  });
  const [updateJob, {loading: updateJobLoading}] = useMutation(AllGraphqlConstant.UPDATE_JOB_MUTATION);
  const [updateJobMedia, {loading: updateJobMediaLoading}] = useMutation(AllGraphqlConstant.UPDATE_JOB_MEDIA_MUTATION);
  const [deleteMedia, {loading: deleteMediaLoading}] = useMutation(AllGraphqlConstant.DELETE_MEDIA_MUTATION);
  const [uploadFile, {isLoading: uploadFileLoading}] = useUploadFileMutation();
  const [removeFileFromS3, {isLoading: removeFileLoading}] = useRemoveFileFromS3Mutation();

  const isLoading = [
    jobDataLoading,
    jobMediaLoading,
    createJobLoading,
    createMediaLoading,
    createJobMediaLoading,
    updateJobLoading,
    updateJobMediaLoading,
    deleteMediaLoading,
    uploadFileLoading,
    removeFileLoading,
  ].some(Boolean);

  const getAuthData = async () => ({
    userId: await AsyncStorage.getItem('userId'),
    token: await AsyncStorage.getItem('userToken'),
  });

  const uploadPhoto = async (photo, token) => {
    const formData = new FormData();
    formData.append('file', {uri: photo.path, type: photo.mime, name: photo.filename});
    return (await uploadFile({body: formData, token}))?.data;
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

  const handleCreateJob = async (data, userId, token) => {
    const jobResponse = await createJob({
      variables: {
        input: {
          name: data.jobTitle,
          jobType: data.jobType,
          description: data.jobDescription,
          dateIssued: data.inspectionDateTime,
          dueDate: data.inspectionCompletionTime,
          customerId: userId,
          notes: data.additionalNotes ?? '',
          status: 'pending',
        },
      },
    }).then(res => res?.data?.createjobs?.jobs);

    const photosData = await Promise.all(data?.photos?.map(photo => uploadPhoto(photo, token)));
    const mediaEntries = await Promise.all(photosData.map(fileData => createMediaEntry(fileData, userId)));
    await createJobMedia({
      variables: {
        jobMedia: {
          jobId: jobResponse?._id,
          mediaIds: mediaEntries.map(media => media?._id),
          status: 'uploaded',
          createdById: userId,
        },
      },
    });

    return jobResponse?._id;
  };

  const handleUpdateJob = async (data, userId, token) => {
    await updateJob({
      variables: {
        id: jobId,
        updates: {
          name: data.jobTitle,
          jobType: data.jobType,
          description: data.jobDescription,
          dateIssued: data.inspectionDateTime,
          dueDate: data.inspectionCompletionTime,
          notes: data.additionalNotes ?? '',
        },
      },
    });

    const currentMediaIds = data?.photos?.filter(photo => photo?.id)?.map(photo => photo?.id);
    const currentKeys = data?.photos?.filter(photo => photo?.key).map(photo => photo?.key);
    const removedMediaIds = originalMediaIdsRef.current?.filter(id => !currentMediaIds.includes(id));
    const removedKeys = originalMediaKeysRef.current?.filter(key => !currentKeys.includes(key));

    await Promise.all(removedKeys?.map(key => removeFileFromS3({body: {key}, token})));
    await Promise.all(
      removedMediaIds?.map(mediaId =>
        Promise.all([
          updateJobMedia({
            variables: {id: safeFirst(jobMedia?.alljobMedias?.jobMedias)?._id, updates: {mediaIds_PULL: [mediaId]}},
          }),
          deleteMedia({variables: {id: mediaId}}),
        ]),
      ),
    );

    const newPhotos = data?.photos?.filter(photo => photo?.modificationDate);
    if (newPhotos.length) {
      const photosData = await Promise.all(newPhotos.map(photo => uploadPhoto(photo, token)));
      const mediaEntries = await Promise.all(photosData.map(fileData => createMediaEntry(fileData, userId)));
      await updateJobMedia({
        variables: {
          id: jobMedia?.alljobMedias?.jobMedias?.[0]?._id,
          updates: {mediaIds_ADDTOSET: mediaEntries.map(media => media._id)},
        },
      });
    }
  };

  const onSubmit = async data => {
    try {
      const {userId, token} = await getAuthData();
      const isEdit = !!jobId;

      if (isEdit) {
        await handleUpdateJob(data, userId, token);
        toast.show(translations?.jobUpdated, {type: 'success', placement: 'top'});
        await Promise.all([refetchJobData(), refetchJobMedia()]);
        navigation.navigate('CreateJobTab', {screen: 'SiteList', params: {jobId: jobId}});
      } else {
        const newJobId = await handleCreateJob(data, userId, token);
        toast.show(translations?.jobCreated, {type: 'success', placement: 'top'});
        navigation.navigate('CreateJobTab', {screen: 'SiteList', params: {jobId: newJobId}});
      }
    } catch (error) {
      console.error('Submission Error:', error);
      toast.show(error instanceof ApolloError ? error.message : 'Failed', {type: 'danger', placement: 'top'});
    }
  };

  return {
    jobData,
    jobMedia,
    isLoading,
    originalMediaIdsRef,
    originalMediaKeysRef,
    onSubmit,
  };
}
