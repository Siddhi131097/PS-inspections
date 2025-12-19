import {Platform} from 'react-native';
import axios from 'axios';
import config, { STATIC_STATUS_CODE } from '../../config';
import Client from '../../graphQl/apolloClient';
import AllGraphqlConstant from '../../graphQl/allGraphQlConstants';
import {nowLocalISOString} from './function';
import JobUpdateService from './JobUpdateService';
import { Toast } from 'react-native-toast-notifications';
import {safeFirst} from './safeArrayAccess';

class JobCompletionServices {
  static async getSimproUrl(path) {
    const response = await axios.get(config.getSimproDetails);

    const baseUrl = response.data?.data?.apiUrl;
    const companyId = response.data?.data?.companyId;
    
    return `${baseUrl}/companies/${companyId}${path}`;
  }

  static async getSimproHeaders() {
    const response = await axios.get(config.getSimproDetails);

    const token = response.data?.data?.apiToken;

    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }
  
  // 🚀 Create folder in Simpro for attachments
  static async createSimproFolder({jobID, responseBody}) {
    try {
      const url = await JobCompletionServices.getSimproUrl(`/jobs/${jobID}/attachments/folders/`);
      const headers = await JobCompletionServices.getSimproHeaders();
      const response = await axios.post(url, responseBody, { headers });
      return response.data;
    } catch (err) {
      const firstResponseError = safeFirst(err?.response?.data?.errors);
      const firstDataError = safeFirst(err?.data?.errors);
      const errorMessage =
      firstResponseError?.message ||
      firstDataError?.message ||
      err?.data?.message ||
      err?.message ||
      'Something went wrong while deleting documents.';
      throw errorMessage;
    }
  }

  // 🔄 Update custom fields in Simpro for the job
  static async createCustomFields({jobID, customFieldID, body}) {
    try {
      const url = await JobCompletionServices.getSimproUrl(`/jobs/${jobID}/customFields/${customFieldID}`);
      const headers = await JobCompletionServices.getSimproHeaders();

      await axios.patch(url, body, { headers });
    } catch (err) {
      const firstResponseError = safeFirst(err?.response?.data?.errors);
      const firstDataError = safeFirst(err?.data?.errors);
      const errorMessage =
      firstResponseError?.message ||
      firstDataError?.message ||
      err?.data?.message ||
      err?.message ||
      'Something went wrong while deleting documents.';
      throw errorMessage;
    }
  }

  // 📎 Upload base64 attachment to Simpro folder
  static async createAttachmentSimpro({jobID, responseBody}) {
    try {
      const url = await JobCompletionServices.getSimproUrl(`/jobs/${jobID}/attachments/files/`);
      const headers = await JobCompletionServices.getSimproHeaders();

      const response = await axios.post(url, responseBody, {headers});
      return response;
    } catch (err) {
      const firstResponseError = safeFirst(err?.response?.data?.errors);
      const firstDataError = safeFirst(err?.data?.errors);
      const errorMessage =
      firstResponseError?.message ||
      firstDataError?.message ||
      err?.data?.message ||
      err?.message ||
      'Something went wrong while deleting documents.';
      throw errorMessage;
    }
  }

  // ✅ Save job completion checklist in backend DB
  static async createJobCompletionChecklist({jobData, checklistData, folderResponse}) {
    try {
      const variables = {
        jobCompletion: {
          inspectionCompletedDate: checklistData?.completionDate ?? nowLocalISOString(),
          inspectorId: safeFirst(jobData?.contractorAssignmentInfo)?.contractorId,
          jobId: jobData?._id,
          simproAttachmentFolderId: folderResponse?.ID?.toString(),
          technicalSpecifications: checklistData?.answers?.map(a => ({
            fieldKey: a.fieldKey,
            simproCustomFieldId: Number(a.simproFieldId),
            value: a.value,
          })),
          updatedAt: new Date(),
        },
      };
      const {data} = await Client.mutate({
        mutation: AllGraphqlConstant.CREATE_JOB_COMPLETION_CHECKLIST,
        variables,
      });
      return data;
    } catch (err) {
      const firstResponseError = safeFirst(err?.response?.data?.errors);
      const firstDataError = safeFirst(err?.data?.errors);
      const errorMessage =
      firstResponseError?.message ||
      firstDataError?.message ||
      err?.data?.message ||
      err?.message ||
      'Something went wrong while deleting documents.';
      throw errorMessage;
    }
  }

  // 🎞️ Save media file details to job completion media collection
  static async createJobCompletionMedia(variables) {
    try {
      const {data} = await Client.mutate({
        mutation: AllGraphqlConstant.CREATE_JOB_COMPLETION_MEDIA,
        variables,
      });
      return data.createjobCompletionMedia;
    } catch (err) {
      const firstResponseError = safeFirst(err?.response?.data?.errors);
      const firstDataError = safeFirst(err?.data?.errors);
      const errorMessage =
      firstResponseError?.message ||
      firstDataError?.message ||
      err?.data?.message ||
      err?.message ||
      'Something went wrong while deleting documents.';
      throw errorMessage;
    }
  }

  // 🎞️ Save Job Stage and status data 
  static async updateJobDetails(jobData) {
    try {
      await JobUpdateService.updateSimproJob({
        jobID: jobData?.externalJobId,
        body: { Stage: 'Complete', Status: STATIC_STATUS_CODE }, // status code of Job : Inspection completed and compliant 
      });
      return true
    } catch (err) {
      const firstResponseError = safeFirst(err?.response?.data?.errors);
      const firstDataError = safeFirst(err?.data?.errors);
      const errorMessage =
      firstResponseError?.message ||
      firstDataError?.message ||
      err?.data?.message ||
      err?.message ||
      'Something went wrong while deleting documents.';
      throw errorMessage;
    }
  }

  // ☁️ Upload file to S3 bucket
  static async uploadFileToS3(photo, token) {
    const formData = new FormData();
    formData.append('file', {
      uri: Platform.OS === 'ios' ? photo.path.replace('file://', '') : photo.path,
      type: photo.mime,
      name: photo.filename || photo.name || "video.mp4",
    });
    try {
       const response = await axios.post(config.uploadFile, formData, {
         headers: {
           'Content-Type': 'multipart/form-data',
         },
         timeout: 360_000, // 4 minutes timeout for large files
         maxBodyLength: Infinity,
         maxContentLength: Infinity,
       });
      return response.data;
    } catch (err) {
      const firstResponseError = safeFirst(err?.response?.data?.errors);
      const firstDataError = safeFirst(err?.data?.errors);
      const errorMessage =
      firstResponseError?.message ||
      firstDataError?.message ||
      err?.data?.message ||
      err?.message ||
      'Something went wrong while deleting documents.';
      throw err;
    }
  }

  // 🛠️ Master handler for full job completion process
  static async handleJobCompletion({checklistData = {}, photoData = [], jobData, userId, token}) {    
    try {
      
      // Step 1: Create folder in Simpro
      const folderResponse = await JobCompletionServices.createSimproFolder({
        jobID: jobData.externalJobId,
        responseBody: {Name: jobData?.name},
      });

      // Step 2: Clean and update custom fields
      const validAnswers = (checklistData?.answers || []).filter(
        a => a?.fieldKey && a?.simproFieldId && !(Array.isArray(a.value) ? a.value.length === 0 : a.value === ''),
      );

      // Add Installation Type to valid answers if it exists
      if (checklistData?.installationType) {
        validAnswers.push({
          fieldKey: 'installationType',
          simproFieldId: checklistData?.installationFieldId ?? '34',
          value: checklistData.installationType || 'Solar Installation',
        });
      }

      if (validAnswers?.length > 0) {
        await Promise.all(
          validAnswers?.map(answer =>
            JobCompletionServices.createCustomFields({
              jobID: jobData.externalJobId,
              customFieldID: answer.simproFieldId,
              body: { Value: answer.value },
            }),
          ),
        );
        
        const index = validAnswers.findIndex(item => item.fieldKey === 'installationType');
        if (index > -1) {
          validAnswers.splice(index, 1);
        }
      }
      // Step 3: Save checklist entry to DB
      const createdJobChecklistDB = await JobCompletionServices.createJobCompletionChecklist({
        jobData,
        checklistData: {...checklistData, answers: validAnswers},
        folderResponse,
      });

      // Step 4: Upload images to S3 and collect metadata
      const allUploads = [];
      for (const [category, images] of Object.entries(photoData || {})) {
        for (const image of images) {
          const uploadedFile = await JobCompletionServices.uploadFileToS3(image, token);
          allUploads.push({
            ...uploadedFile.data,
            originalFileName: image.filename || image.name || 'unknown',
            category,
            geo: image?.geo ?? null,
            uploadedAt: nowLocalISOString(),
          });
        }
      }

      // got error while uploading pdf need to check #pratham check this comment code this is important for certificate

      if (checklistData?.certificateFile) {
        const certFile = safeFirst(checklistData.certificateFile);
        const uploadedCert = await JobCompletionServices.uploadFileToS3(certFile, token);
        allUploads.push({
          ...uploadedCert.data,
          originalFileName: certFile.filename || certFile.name || 'certificate',
          category: 'Certificate',
          geo: certFile?.geo ?? null,
          uploadedAt: nowLocalISOString(),
        });
      }

      if (allUploads?.length > 0) {
        for (const uploadData of allUploads) {
          let coordinates;
          if (uploadData.geo !== null) {
            coordinates =
              uploadData?.geo && uploadData?.geo?.longitude && uploadData?.geo?.latitude
                ? [uploadData?.geo?.longitude, uploadData?.geo?.latitude]
                : null;
          }

          const variables = {
            jobCompletionMedia: {
              mediaFiles: [
                {
                  fileName: uploadData.originalFileName,
                  fileExtension: uploadData.extension,
                  createdById: userId,
                  createdAt: uploadData.uploadedAt,
                  fileSize: uploadData.size?.toString(),
                  fileUrl: uploadData.location,
                  fileType: uploadData.mimetype,
                  key: uploadData.key,
                  version: uploadData.version,
                },
              ],
              jobCompletionId: createdJobChecklistDB?.createjobCompletion?.jobCompletion?._id,
              createdById: userId,
              createdAt: uploadData.uploadedAt,
              docName: uploadData.category,
              addedById: userId,
              jobId: jobData._id,
              ...(coordinates && {location: {coordinates, type: 'Point'}}),
            },
          };

          await JobCompletionServices.createJobCompletionMedia(variables);
        }

        return {
          success: true,
          backgroundTask: {
            jobId: jobData?._id,
            jobName: jobData?.name,
            jobMeta: {
              _id: jobData?._id,
              externalJobId: jobData?.externalJobId,
              jobCompletionId: createdJobChecklistDB?.createjobCompletion?.jobCompletion?._id,
            },
            folderResponse,
            uploads: allUploads,
            statusOnly: false,
          },
        };
      }

      let deferredStatusUpdate = false;
      try {
        await JobCompletionServices.updateJobDetails(jobData);
      } catch (statusError) {
        deferredStatusUpdate = true;
        
      }

      return {
        success: true,
        backgroundTask: deferredStatusUpdate
          ? {
              jobId: jobData?._id,
              jobName: jobData?.name,
              jobMeta: {
                _id: jobData?._id,
                externalJobId: jobData?.externalJobId,
                jobCompletionId: createdJobChecklistDB?.createjobCompletion?.jobCompletion?._id,
              },
              folderResponse,
              uploads: [],
              statusOnly: true,
            }
          : null,
      };
    } catch (error) {
      
      // Ensure we pass a string message to the toast (don't pass the full error object)
      const message =
        error?.response?.data?.errors?.[0]?.message ||
        error?.response?.data?.message ||
        error?.data?.message ||
        error?.message ||
        (typeof error === 'string' ? error : JSON.stringify(error));
        
      // Toast.show(message, { type: 'danger' })
      throw error;
    }
  }
}

export default JobCompletionServices;
