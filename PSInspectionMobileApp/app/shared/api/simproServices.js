import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {fetchSimproToken} from '../utils/helper/function';

const baseQueryWithSimproToken = async (args, api, extraOptions) => {
  let simproBaseUrl = await AsyncStorage.getItem('simpro_base_url');
  let simproCompanyId = await AsyncStorage.getItem('simpro_company_id');
  let simproToken = await AsyncStorage.getItem('simpro_access_token');

  if (!simproBaseUrl || !simproToken || !simproCompanyId) {
    const { token, baseUrl, companyId } = await fetchSimproToken();
    simproBaseUrl = baseUrl;
    simproCompanyId = companyId;
    simproToken = token;
  }

  const dynamicBaseUrl = `${simproBaseUrl}/companies/${simproCompanyId}/`;

  const rawBaseQuery = fetchBaseQuery({
    baseUrl: dynamicBaseUrl,
    prepareHeaders: headers => {
      headers.set('Authorization', `Bearer ${simproToken}`);
      headers.set('Accept', 'application/json');

      if (!(headers.get('Content-Type') === 'multipart/form-data')) {
        headers.set('Content-Type', 'application/json');
      }
      return headers;
    },
  });

  return rawBaseQuery(args, api, extraOptions);
};

const simproApi = createApi({
  reducerPath: 'simproApi',
  baseQuery: baseQueryWithSimproToken,
  endpoints: builder => ({
    createCompanyCustomer: builder.mutation({
      query: payload => ({
        url: `customers/companies/`,
        method: 'POST',
        body: payload,
      }),
    }),
    createIndividualCustomer: builder.mutation({
      query: payload => ({
        url: `customers/individuals/`,
        method: 'POST',
        body: payload,
      }),
    }),
    createCompanyCustomerMedia: builder.mutation({
      query: payload => ({
        url: `customers/${payload.customerID}/attachments/files/`,
        method: 'POST',
        body: payload.body,
      }),
    }),
    deleteCompanyCustomerMedia: builder.mutation({
      query: payload => ({
        url: `customers/${payload.customerID}/attachments/files/${payload.fileID}`,
      }),
    }),
    getCompanyCustomer: builder.mutation({
      query: payload => ({
        url: `customers/companies/${payload.companyId}`,
        method: 'GET',
      }),
    }),
    getCompanyCustomerMedia: builder.mutation({
      query: payload => `customers/${payload.customerID}/attachments/files/${payload.fileID}`,
    }),
    getJobTimeline: builder.mutation({
      query: payload => ({
        url: `jobs/${payload.jobID}/timelines/`,
        method: 'GET',
      }),
    }),
    updateIndividualCustomer: builder.mutation({
      query: payload => ({
        url: `customers/individuals/${payload.customerID}`,
        method: 'PATCH',
        body: payload.body,
      }),
    }),
    updateCompanyCustomer: builder.mutation({
      query: payload => ({
        url: `customers/companies/${payload.customerID}`,
        method: 'PATCH',
        body: payload.body,
      }),
    }),
    createSimproJob: builder.mutation({
      query: payload => ({
        url: `jobs/`,
        method: 'POST',
        body: payload.body,
      }),
    }),
    updateSimproJob: builder.mutation({
      query: payload => ({
        url: `jobs/${payload.jobID}`,
        method: 'PATCH',
        body: payload.body,
      }),
    }),
    createSimproSite: builder.mutation({
      query: payload => ({
        url: `sites/`,
        method: 'POST',
        body: payload.body,
      }),
    }),
    updateSimproSite: builder.mutation({
      query: payload => ({
        url: `sites/${payload.siteID}`,
        method: 'PATCH',
        body: payload.body,
      }),
    }),
    deleteSimproSite: builder.mutation({
      query: payload => ({
        url: `sites/${payload.siteID}`,
      }),
    }),
    createInspector: builder.mutation({
      query: payload => ({
        url: `employees/`,
        method: 'POST',
        body: payload,
      }),
    }),
    updateInspector: builder.mutation({
      query: payload => ({
        url: `employees/${payload?.inspectorId}`,
        method: 'PATCH',
        body: payload?.requestBody,
      }),
    }),
    updateContractor: builder.mutation({
      query: payload => ({
        url: `contractors/${payload?.contractorID}`,
        method: 'PATCH',
        body: payload?.requestBody,
      }),
    }),
    getSecurityGroup: builder.mutation({
      query: payload => ({
        url: `setup/securityGroups/`,
        method: 'GET',
      }),
    }),
    createLicence: builder.mutation({
      query: payload => ({
        url: `employees/${payload.employeeID}/licences/`,
        method: 'POST',
        body: payload.requestBody,
      }),
    }),
    updateMediaLicence: builder.mutation({
      query: payload => ({
        url: `employees/${payload.employeeID}/licences/${payload.licenceID}/attachments/files/`,
        method: 'POST',
        body: payload.requestBody,
      }),
    }),
    deleteLicense: builder.mutation({
      query: payload => ({
        url: `employees/${payload.employeeID}/licences/${payload.licenceID}`,
      }),
    }),
    deleteLicenseMedia: builder.mutation({
      query: payload => ({
        url: `employees/${payload.employeeID}/licences/${payload.licenceID}/attachments/files/${payload.fileID}`,
      }),
    }),
    createContractorLicence: builder.mutation({
      query: payload => ({
        url: `contractors/${payload.contractorId}/licences/`,
        method: 'POST',
        body: payload.requestBody,
      }),
    }),
    updateContractorMediaLicence: builder.mutation({
      query: payload => ({
        url: `contractors/${payload.contractorId}/licences/${payload.licenceID}/attachments/files/`,
        method: 'POST',
        body: payload.requestBody,
      }),
    }),
    deleteContractorLicense: builder.mutation({
      query: payload => ({
        url: `contractors/${payload.employeeID}/licences/${payload.licenceID}`,
      }),
    }),
    deleteContractorLicenseMedia: builder.mutation({
      query: payload => ({
        url: `contractors/${payload.employeeID}/licences/${payload.licenceID}/attachments/files/${payload.fileID}`,
      }),
    }),
    addCustomFields: builder.mutation({
      query: payload => ({
        url: `jobs/${payload.jobID}/customFields/${payload.customFieldID}`,
      }),
    }),
    createFolder: builder.mutation({
      query: payload => ({
        url: `jobs/${payload.jobID}/attachments/folders/`,
      }),
    }),
    authenticateInspector: builder.mutation({
      query: payload => ({
        url: `${payload.oauthUrl}`,
        method: 'POST',
        body: payload.body,
      }),
    }),
    updateJobScheduleDate: builder.mutation({
      query: payload =>({
        url: `jobs/${payload.jobID}/sections/${payload.sectionID}/costCenters/${payload.costCenterID}/schedules/${payload.scheduleID}`,
        method: 'PATCH',
        body: payload.body,
      })
    })
  }),
});

export const {
  useCreateIndividualCustomerMutation,
  useCreateCompanyCustomerMutation,
  useGetCompanyCustomerMutation,
  useGetCompanyCustomerMediaQuery,
  useCreateCompanyCustomerMediaMutation,
  useDeleteCompanyCustomerMediaMutation,
  useUpdateCompanyCustomerMutation,
  useCreateSimproJobMutation,
  useUpdateSimproJobMutation,
  useCreateSimproSiteMutation,
  useUpdateSimproSiteMutation,
  useDeleteSimproSiteMutation,
  useCreateInspectorMutation,
  useUpdateInspectorMutation,
  useGetSecurityGroupMutation,
  useUpdateIndividualCustomerMutation,
  useGetJobTimelineMutation,
  useCreateLicenceMutation,
  useUpdateMediaLicenceMutation,
  useDeleteLicenseMediaMutation,
  useDeleteLicenseMutation,
  useCreateFolderMutation,
  useAddCustomFieldsMutation,
  useAuthenticateInspectorMutation,
  useCreateContractorLicenceMutation,
  useDeleteContractorLicenseMediaMutation,
  useDeleteContractorLicenseMutation,
  useUpdateContractorMediaLicenceMutation,
  useUpdateContractorMutation,
  useUpdateJobScheduleDateMutation
} = simproApi;

export default simproApi;
