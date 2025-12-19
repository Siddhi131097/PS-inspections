import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import config from '../../shared/config';

const mediaApi = createApi({
  reducerPath: 'mediaApi',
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
        redirect: 'follow'
      })
    }),
    removeFile: builder.mutation({
      query: payload => ({
        url: config.removeFile,
        method: 'POST',
        body: payload.body,
      }),
    })
  }),
});

export const {
  useUploadFileMutation,
  useRemoveFileMutation
} = mediaApi;

export default mediaApi;
