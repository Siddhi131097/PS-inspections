import AsyncStorage from '@react-native-async-storage/async-storage';

import Client from '../../graphQl/apolloClient';
import AllGraphqlConstant from '../../graphQl/allGraphQlConstants';
import store from '../../store/store';
import config from '../../config';
import axios from 'axios';
import { fetchSimproToken, parseDateTime } from './function';
import {safeFirst, safeGet} from './safeArrayAccess';
import moment from 'moment';
class JobUpdateService {
  // 🚀 1️⃣ Handle Upload File
  static async uploadFile(photo, token) {
    // ➡️ Prepare form data for file upload
    const formData = new FormData();
    formData.append('file', {uri: photo.path, type: photo.mime, name: photo.filename || photo.name});

    try {
      // ➡️ Send POST request to upload the file
      const response = await axios.post(config.uploadFile, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // 🚀 2️⃣ Handle Remove File from S3
  static async removeFileFromS3(key, token) {
    try {
      // ➡️ Send DELETE request to remove the file from S3
      await axios.post(config.removeFile, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        data: {key},
      });
    } catch (error) {}
  }

  // 🚀 3️⃣ Handle Update Simpro Job
  static async updateSimproJob(payload) {
    try {
      let simproBaseUrl = await AsyncStorage.getItem('simpro_base_url');
      let simproToken = await AsyncStorage.getItem('simpro_access_token');
      let simproCompanyId = await AsyncStorage.getItem('simpro_company_id');

      if (!simproBaseUrl || !simproToken || !simproCompanyId) {
        const { token, baseUrl, companyId } = await fetchSimproToken();
        simproBaseUrl = baseUrl;
        simproCompanyId = companyId;
        simproToken = token;
      }
      if (!simproBaseUrl || !simproToken) {
        throw new Error('Missing Simpro base URL or simpro token in storage');
      }

      const dynamicBaseUrl = `${simproBaseUrl}/companies/${simproCompanyId}/`;

      // ➡️ Send PATCH request to update the Simpro job status
      const url = `${dynamicBaseUrl}jobs/${payload.jobID}`;
      await axios.patch(url, payload.body, {
        headers: {
          Authorization: `Bearer ${simproToken}`,
          'Content-Type': 'application/json',
        },
      });
    } catch (error) {
      throw error
    }
  }

  // handle update Simpro WorkType 
  static async updateSimproWorkType(payload) {
    try {
      let simproBaseUrl = await AsyncStorage.getItem('simpro_base_url');
      let simproToken = await AsyncStorage.getItem('simpro_access_token');
      let simproCompanyId = await AsyncStorage.getItem('simpro_company_id');

      if (!simproBaseUrl || !simproToken || !simproCompanyId) {
        const { token, baseUrl, companyId } = await fetchSimproToken();
        simproBaseUrl = baseUrl;
        simproCompanyId = companyId;
        simproToken = token;
      }
      if (!simproBaseUrl || !simproToken) {
        throw new Error('Missing Simpro base URL or simpro token in storage');
      }

      const dynamicBaseUrl = `${simproBaseUrl}/companies/${simproCompanyId}/`;

      // ➡️ Send PATCH request to update the Simpro job status
      const url = `${dynamicBaseUrl}jobs/${payload.jobID}/customFields/${payload.customFieldID}`;
      await axios.patch(url, payload.body, {
        headers: {
          Authorization: `Bearer ${simproToken}`,
          'Content-Type': 'application/json',
        },
      });
    } catch (error) {
      throw error
    }
  }

  static async handleMediaUpdate(mediaList, originalMediaIdsRef, originalMediaKeysRef, jobMedia, userId, token, jobId) {
    if (!mediaList || mediaList.length === 0) return;

    // 🚀 1️⃣ Get Current Media IDs and Keys
    const currentMediaIds = mediaList.filter(media => media?.id)?.map(media => media?.id);
    const currentKeys = mediaList.filter(media => media?.key).map(media => media?.key);

    // 🚀 2️⃣ Find Removed Media IDs and Keys
    const removedMediaIds = originalMediaIdsRef.current?.filter(id => !currentMediaIds.includes(id));
    const removedKeys = originalMediaKeysRef.current?.filter(key => !currentKeys.includes(key));

    // ➡️ 3️⃣ Delete removed files from S3
    if (removedKeys !== undefined) {
      await Promise.all(removedKeys?.map(key => JobUpdateService.removeFileFromS3(key, token)));
    }

    if (removedMediaIds !== undefined) {
      // ➡️ 4️⃣ Remove the media references from the backend
      await Promise.all(
        removedMediaIds?.map(mediaId =>
          Promise.all([
            Client.mutate({
              mutation: AllGraphqlConstant.UPDATE_JOB_MEDIA_MUTATION,
              variables: {
                id: safeFirst(jobMedia?.alljobMedias?.jobMedias)?._id,
                updates: {mediaIds_PULL: [mediaId]},
              },
            }),
            Client.mutate({
              mutation: AllGraphqlConstant.DELETE_MEDIA_MUTATION,
              variables: {id: mediaId},
            }),
          ]),
        ),
      );
    }

    // 🚀 5️⃣ Upload New Media and Update Job Media
    const newMedia = mediaList.filter(media => {
      if (media?.mime === 'application/pdf') {
        return media?.isNew === true;
      }
      return media?.modificationDate !== undefined;
    });
    if (newMedia.length > 0) {
      const mediaData = await Promise.all(newMedia.map(media => JobUpdateService.uploadFile(media, token)));

      const mediaEntries = await Promise.all(
        mediaData.map(fileData =>
          Client.mutate({
            mutation: AllGraphqlConstant.CREATE_MEDIA_MUTATION,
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
          }),
        ),
      );

      // ➡️ 6️⃣ Add the new media entries to the job
      const mediaIds = mediaEntries.map(entry => entry.data.createmedia.media._id);

      if (jobMedia?.alljobMedias?.jobMedias?.[0]?._id) {
        await Client.mutate({
          mutation: AllGraphqlConstant.UPDATE_JOB_MEDIA_MUTATION,
          variables: {
            id: jobMedia?.alljobMedias?.jobMedias?.[0]?._id,
            updates: {mediaIds_ADDTOSET: mediaIds},
          },
        });
      } else {
        await Client.mutate({
          mutation: AllGraphqlConstant.CREATE_JOB_MEDIA_MUTATION,
          variables: {
            jobMedia: {
              jobId,
              mediaIds,
              status: 'uploaded',
              createdById: userId,
            },
          },
        });
      }
    }
  }

  // 🚀 4️⃣ Main Job Update Handler
  static async handleUpdateJob(
    data,
    jobId,
    originalMediaIdsRef,
    originalMediaKeysRef,
    navigation,
    jobData,
    jobMedia,
    simproCustomFieldss,
  ) {
    // 🔄 Fetch user ID and token from AsyncStorage
    const userId = await AsyncStorage.getItem('userId');
    const token = await AsyncStorage.getItem('userToken');
    try {
      // 🔄 Get user details from the Redux store
      const userDetails = store.getState().users.userDetails;
      const isCurrentUserInspector = userDetails?.roles === 'inspector';

      // 🔄 Build Variables based on user role
      let variables;
      if (isCurrentUserInspector) {
        // If user is inspector, only stage is updated
        variables = {
          id: jobId,
          updates: {
            stage: data?.jobStage?.value ? data?.jobStage?.value : data?.jobStage,
          },
        };
      } else {
        // If user is admin or other, update full job details
        variables = {
          id: jobId,
          updates: {
            name: data.jobTitle,
            // jobTypeId: data?.jobType?.id,
            // description: data.jobDescription,
            installationTypeId: data?.jobDescription?.child?.id
              ? data?.jobDescription?.child?.id
              : data?.jobDescription?.parent?.id,
            // dateIssued: data.inspectionDate,
            // preferredStartTime: data.inspectionStartTime,
            preferredEndTime: data.inspectionEndTime,
            // dueDate: data.inspectionCompletionTime,
            notes: data.additionalNotes ?? '',
            stage: data?.jobStage?.value ? data?.jobStage?.value : data?.jobStage,
            workOrderNo: data?.workOrderNumber ?? '',
          },
        };
      }

      // // 🔄 Apollo Client Mutation to update the job
      const response = await Client.mutate({
        mutation: AllGraphqlConstant.UPDATE_JOB_MUTATION,
        variables,
      });

      let simproPayload = {
        jobID: jobData?.externalJobId,
        customFieldID: Number(safeGet(simproCustomFieldss, 1)?.simproFieldId),
        body: { Value: data?.jobDescription?.parent?.value },
      }

      if (data?.jobDescription?.parent) {
        await JobUpdateService.updateSimproWorkType(simproPayload)
      }
      if (data?.jobDescription?.child) {
        simproPayload.customFieldID = Number(safeFirst(simproCustomFieldss)?.simproFieldId)
        simproPayload.body = {
          Value: data?.jobDescription?.child?.value
        }
        await JobUpdateService.updateSimproWorkType(simproPayload)
      }

      // 🔄 Prepare the payload for Simpro sync
      const payload = {
        jobID: Number(jobData?.externalJobId),
        body: {
          Stage: data?.jobStage?.value
          ? data?.jobStage?.value === 'Completed'
          ? 'Complete'
          : data?.jobStage?.value
          : data?.jobStage,
          // Status: data?.jobStatus?.id ?? '',
          DateIssued: moment(data?.inspectionDate).format('YYYY-MM-DD'),
          DueDate:moment(data?.inspectionCompletionTime).format('YYYY-MM-DD'),
          Notes: data.additionalNotes,
          Name: data.jobTitle,
        },
      };
      
      await JobUpdateService.updateSimproJob(payload);
      // 🔄 If user is inspector, sync with Simpro and navigate back to Home
      if (response && isCurrentUserInspector) {
        if (!navigation?.reset) {
          return {
            siteId: response?.data?.updatejobs?.jobs?.siteId,
            externalSiteId: response?.data?.updatejobs?.jobs?.siteAddress?.externalSiteId,
          };
        }
        navigation.reset({
          index: 0,
          routes: [{ name: 'HomeTab', params: { screen: 'Home' } }],
        });
      }

      await JobUpdateService.handleMediaUpdate(
        [...(data?.photos ?? []), ...(data?.documents ?? [])], // 🔄 Merged list
        originalMediaIdsRef,
        originalMediaKeysRef,
        jobMedia,
        userId,
        token,
        jobId,
      );

      return {
        siteId: response?.data?.updatejobs?.jobs?.siteId,
        externalSiteId: response?.data?.updatejobs?.jobs?.siteAddress?.externalSiteId,
      };
    } catch (error) {
      throw error
    }
  }
}

export default JobUpdateService;
