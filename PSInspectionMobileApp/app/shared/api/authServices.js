import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import config from '../../shared/config';

const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({baseUrl: config.baseUrl}),
  endpoints: builder => ({
    uploadFile: builder.mutation({
      query: payload => ({
        url: config.uploadFile,
        method: 'POST',
        body: payload.body,
        headers: {
          Authorization: payload.token,
        },
        redirect: 'follow',
      }),
    }),
    removeFileFromS3: builder.mutation({
      query: payload => ({
        url: config.removeFile,
        method: 'POST',
        body: payload.body,
        headers: {
          Authorization: payload.token,
        },
      }),
    }),
    loginUser: builder.mutation({
      query: payload => ({
        url: config.login,
        method: 'POST',
        body: payload,
      }),
    }),
    registerUser: builder.mutation({
      query: payload => ({
        url: config.registerUser,
        method: 'POST',
        body: payload,
      }),
    }),
    resetPassword: builder.mutation({
      query: payload => ({
        url: config.resetPassword,
        method: 'POST',
        body: payload,
      }),
    }),
    setPassword: builder.mutation({
      query: payload => ({
        url: config.setPassword,
        method: 'POST',
        body: payload,
      }),
    }),
    sendEmail: builder.mutation({
      query: payload => ({
        url: config.sendEmail,
        method: 'POST',
        body: payload,
      }),
    }),
    resendOtp: builder.mutation({
      query: payload => ({
        url: config.resetOtp,
        method: 'POST',
        body: payload,
      }),
    }),
    otpVerification: builder.mutation({
      query: payload => ({
        url: config.otpVerification,
        method: 'POST',
        body: payload,
      }),
    }),
    getTranslations: builder.query({
      query: payload => config.translation,
    }),
    getFaq:builder.query({
      query: payload => config.faq
    }),
    setDeviceId: builder.mutation({
      query: payload => ({
        url: config.addDeviceId,
        method: 'POST',
        body: payload
      })
    }),
    sendNotification: builder.mutation({
      query: payload => ({
        url: config.sendNotification,
        method: "POST",
        body: payload
      })
    }),
    filterData: builder.mutation({
      query: payload => ({
        url: config.filter,
        method:"POST",
        body: payload
      })
    }),
    filterInspectorData: builder.mutation({
      query: payload => ({
        url: config.inspectorFilter,
        method:"POST",
        body: payload
      })
    }),
    generateUserToken: builder.mutation({
      query: payload =>({
        url: config.generateToken,
        method: "POST",
        body: payload
      })
    }),
    checkUser: builder.mutation({
      query: payload => ({
        url: config.checkUser,
        method: 'POST',
        body: payload,
      }),
    }),
     updateJobNote: builder.mutation({
      query: payload => ({
        url: config.updateNote,
        method: 'POST',
        body: payload,
      }),
    }),
    filterJobs: builder.mutation({
      query: payload => ({
        url: config.customerJobs,
        method: 'POST',
        body: payload,
      }),
    }),
    filterInspectorJobs: builder.mutation({
      query: payload => ({
        url: config.customerSearch,
        method: 'POST',
        body: payload,
      }),
    }),
  }),
});

export const {
  useLoginUserMutation,
  useRegisterUserMutation,
  useResetPasswordMutation,
  useSetPasswordMutation,
  useSendEmailMutation,
  useUploadFileMutation,
  useResendOtpMutation,
  useOtpVerificationMutation,
  useRemoveFileFromS3Mutation,
  useGetTranslationsQuery,
  useSetDeviceIdMutation,
  useSendNotificationMutation,
  useGetFaqQuery,
  useFilterDataMutation,
  useFilterInspectorDataMutation,
  useGenerateUserTokenMutation,
  useCheckUserMutation,
  useUpdateJobNoteMutation,
  useFilterJobsMutation,
  useFilterInspectorJobsMutation
} = authApi;

export default authApi;
