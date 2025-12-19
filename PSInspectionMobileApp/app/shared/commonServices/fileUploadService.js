import {Platform, Alert} from 'react-native';
import RNFetchBlob from 'react-native-blob-util';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import { isIOS } from "../constant";
// import { downloadPermission, getFileName } from "../utils/helper/function";

import {pick, types} from '@react-native-documents/picker';
import AllGraphqlConstant from '../graphQl/allGraphQlConstants';
import Client from '../graphQl/apolloClient';
import {safeFirst} from '../utils/helper/safeArrayAccess';

export const pickDocument = async () => {
  try {
    const documentPickerResponse = await pick({type: [types.pdf, types.docx], allowMultiSelection: false});
    return safeFirst(documentPickerResponse);
  } catch (error) {
    throw error;
  }
};

export const createCustomerMediaInDB = async (mediaObj, toast, toastMessage,simproApiResponse,updateUser) => {
  try {
    let userId = await AsyncStorage.getItem("userId");
    const updateUserQueryVariable = {
      id: userId,
      updates: {
        profile_UPDATE: {
          simproContractId : simproApiResponse?.ID,
        },
      },
    }

    let queryVariable = {
      "customerMedia": {
        "medias": [
          {
            "key": mediaObj?.key,
            "fileUrl": mediaObj?.location,
            "fileType": mediaObj?.mimetype,
            "fileSize": mediaObj?.size?.toString(),
            "fileName": mediaObj?.fileName,
            "fileExtension": mediaObj?.extension,
            "version": mediaObj?.version,
            "createdById": userId,
            "createdAt": new Date(),
          }
        ],
        "userId": userId,
      }
    }
    const { data: { createcustomerMedia: { success, customerMedia: { _id, medias } } } } = await Client.mutate({
      mutation: AllGraphqlConstant.CREATE_CUSTOMER_MEDIA,
      variables: queryVariable
    })
    if (success) {
      await AsyncStorage.setItem("customerMediaId", _id)
      const firstMedia = safeFirst(medias);
      await AsyncStorage.setItem("mediaId", firstMedia?._id);
      await AsyncStorage.setItem("mediaKey", firstMedia?.key);
      toast.show(toastMessage, { type: "success" })

      if(simproApiResponse ){
        const responseUpdateUser = await updateUser({variables: updateUserQueryVariable});
        if (responseUpdateUser) {
          return medias;
        }
      }
      else{
        return medias;
      }
    }
  } catch (error) {
    toast.show(error?.data?.message, { type: "danger" })
  }
}

export const deleteMedia = async (fetchUserData, toast, toastMessage, removeFile) => {
  try {
    let customerMediaId = await AsyncStorage.getItem("customerMediaId");
    let mediaId = await AsyncStorage.getItem("mediaId");

    const DeleteS3Response = await removeFileFromS3(removeFile)
    if (DeleteS3Response) {
      const responseMedia = await Client.mutate({
        mutation: AllGraphqlConstant.DELETE_MEDIA_MUTATION,
        variables: {
          "id": mediaId
        }
      })

      if (responseMedia) {
        const responseCustomerData = await Client.mutate({
          mutation: AllGraphqlConstant.DELETE_CUSTOMER_MEDIA,
          variables: {
            "id": customerMediaId
          }
        })
        if (responseCustomerData) {
          toast.show(toastMessage, { type: "success" })
          fetchUserData()
        }
      }
    }
  } catch (error) {
    throw error
  }
}

export const updateCustomerMedia = async (mediaObj,toast) => {
  try {
    const userId = await AsyncStorage.getItem("userId");
    const customerMediaId = await AsyncStorage.getItem("customerMediaId");

    let dataObj = 
    {
      id: customerMediaId,
      updates: {
        medias_ADD: [
          {
            fileUrl: mediaObj?.location,
            fileType: mediaObj?.mimetype,
            fileSize: mediaObj?.size?.toString(),
            fileName: mediaObj?.fileName,
            fileExtension: mediaObj?.extension,
            key: mediaObj?.key,
            version: mediaObj?.version,
            updatedById: userId,
            updatedAt: new Date()
          }
        ],
        userId:userId
      },
    }
    
    const {data:{updatecustomerMedia:{customerMedia:{medias},success}}} = await Client.mutate({
      mutation: AllGraphqlConstant.UPDATE_CUSTOMER_MEDIA,
      variables: dataObj
    })
    // if (success) {
    //   await AsyncStorage.setItem("mediaId", _id)
    //   fetchUserData(userId)
    //   toast.show("File Updated Successfully!",{type:"success"})
    // fetchUserData()
    //   // updateProfileData('updateImage', media)
    // }
  } catch (error) {
    toast.show(error?.data?.message, { type: "danger" })
  }
}

// mimeTypes
// docx : application/vnd.openxmlformats-officedocument.wordprocessingml.document
// doc :application/msword
// XLSX : application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
// PPTX : application/vnd.openxmlformats-officedocument.presentationml.presentation
export const downloadDocument = async (url, fileName = "documentFile", mimeType = 'application/pdf') => {
  const path = Platform.OS === 'ios'
    ? `${RNFetchBlob.fs.dirs.DocumentDir}/${fileName}`
    : `${RNFetchBlob.fs.dirs.DownloadDir}/${fileName}`;

  try {
    const res = await RNFetchBlob.config(
      Platform.select({
        ios: { path, fileCache: true },
        android: {
          addAndroidDownloads: {
            useDownloadManager: true,
            notification: true,
            mime: mimeType,
            title: fileName,
            description: 'Downloading document...',
            path,
            mediaScannable: true,
          },
        },
      })
    ).fetch('GET', url);

    Alert.alert('Download complete', `File saved to:\n${res.path()}`);
    
  } catch (err) {
    console.error(err);
    Alert.alert('Download failed', 'Something went wrong.');
  }
};

export const convertMainRemoteFileToBase64 = async (url) => {
  try {
    const localPath = `${RNFetchBlob.fs.dirs.DocumentDir}/temp-doc.pdf`;

    const res = await RNFetchBlob.config({
      path: localPath,
      fileCache: true,
    }).fetch('GET', url);

    const base64Data = await RNFetchBlob.fs.readFile(res.path(), 'base64');

    // Optional: Clean up temp file
    await RNFetchBlob.fs.unlink(res.path());

    return base64Data;
  } catch (error) {
    throw error;
  }
};
