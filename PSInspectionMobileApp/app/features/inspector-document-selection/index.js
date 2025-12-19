import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ScrollView, View, Text, Platform, TouchableOpacity, SafeAreaView} from 'react-native';
import {useSelector} from 'react-redux';
import {Button, useTheme} from 'react-native-paper';
import {useQuery} from '@apollo/client';
import {useToast} from 'react-native-toast-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import moment from 'moment';

import AllGraphqlConstant from '../../shared/graphQl/allGraphQlConstants';
import {convertMainRemoteFileToBase64, pickDocument} from '../../shared/commonServices/fileUploadService';
import Client from '../../shared/graphQl/apolloClient';
import CustomDatePicker from '../../shared/commonComponents/customDatePicker';
import LoadingScreen from '../../shared/commonComponents/loadingScreen';
import {useRemoveFileFromS3Mutation, useUploadFileMutation} from '../../shared/api/authServices';
import CommonAppBarHeader from '../../shared/commonComponents/commonAppBarHeader';
import File from '../../shared/commonComponents/fileUpload/file';

import UploadIcon from '../../assets/SVG/UploadIcon';
import useThemedStyles from '../../shared/utils/theme/useThemedStyles';
import licenseStyle from './style';
import {
  useCreateContractorLicenceMutation,
  useCreateLicenceMutation,
  useDeleteContractorLicenseMediaMutation,
  useDeleteContractorLicenseMutation,
  useDeleteLicenseMediaMutation,
  useDeleteLicenseMutation,
  useUpdateContractorMediaLicenceMutation,
  useUpdateMediaLicenceMutation,
} from '../../shared/api/simproServices';
import {useFocusEffect} from '@react-navigation/native';
import useManualOfflineMode from '../../shared/hooks/useManualOfflineMode';
import useIsOffline from '../../shared/hooks/useIsOffline';
import {safeFirst, safeSplitFirst} from '../../shared/utils/helper/safeArrayAccess';

const DocumentSelectionScreen = ({navigation}) => {
  const [documents, setDocuments] = useState({});
  const hasHydratedDocumentsRef = useRef(false);
  const [userId, setUserId] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [mainLoading, setMainLoading] = useState(false);
  const userDetails = useSelector(state => state.users.userDetails);
  const isContractor = userDetails?.profile?.externalRole === 'contractor';
  const {isManualOffline} = useManualOfflineMode();
  const networkOffline = useIsOffline(isManualOffline);
  const isOffline = useMemo(() => isManualOffline || networkOffline, [isManualOffline, networkOffline]);

  const theme = useTheme();
  const toast = useToast();
  const styles = useThemedStyles(licenseStyle);
  const {
    container,
    main,
    title,
    subMain,
    heading,
    buttonMain,
    uploadButton,
    uploadButtonText,
    fileStyle,
    marginStyle,
    errorStyle,
    buttonMainStyle,
    mainSection,
  } = styles;

  const [uploadFile, {isLoading: uploadFileLoading}] = useUploadFileMutation();
  const [removeFileFromS3, {isLoading: removeFileLoading}] = useRemoveFileFromS3Mutation();

  // for employee
  const [createLicense] = useCreateLicenceMutation();
  const [updateMediaLicense] = useUpdateMediaLicenceMutation();
  const [deleteLicense] = useDeleteLicenseMutation();
  const [deleteLicenseMedia] = useDeleteLicenseMediaMutation();

  // for Contractor
  const [createContractorLicense] = useCreateContractorLicenceMutation();
  const [updateContractorMediaLicense] = useUpdateContractorMediaLicenceMutation();
  const [deleteContractorLicense] = useDeleteContractorLicenseMutation();
  const [deleteContractorLicenseMedia] = useDeleteContractorLicenseMediaMutation();

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const {data, loading: licenseLoading, refetch: refetchAllLicenses} = useQuery(AllGraphqlConstant.GET_ALL_LICENSES);
  const licensess = data?.alllicensess?.licensess || [];

  const {
    data: inspectorMediasData,
    refetch: refetchJOBMedia,
    loading: jobMediaLoading,
  } = useQuery(AllGraphqlConstant.GET_INSPECTOR_MEDIA, {
    variables: {
      inspectorId: userId,
      statusNin: 'deleted',
    },
    skip: !userId,
  });

  const {data: userData, loading: userDataloader} = useQuery(AllGraphqlConstant.GET_USER_PROFILE, {
    variables: {id: userId},
  });

  const isLoading = [
    licenseLoading,
    jobMediaLoading,
    uploadFileLoading,
    removeFileLoading,
    mainLoading,
    userDataloader,
  ].some(Boolean);

  const inspectorMedias = inspectorMediasData?.allinspectorMedias?.inspectorMedias || [];

  useEffect(() => {
    const fetchUserId = async () => {
      const id = await AsyncStorage.getItem('userId');
      if (id) setUserId(id);
    };
    fetchUserId();
  }, []);

  useEffect(() => {
    if (hasHydratedDocumentsRef.current) {
      return;
    }

    if (!inspectorMedias || inspectorMedias.length === 0 || !licensess.length || !userId) {
      return;
    }

    const initialDocs = {};

    inspectorMedias.forEach(media => {
      const license = licensess.find(l => l._id === media.licenseId);
      if (!license) return;

      const firstMediaInfo = safeFirst(media.mediaInfo);
      initialDocs[license.name] = {
        file: {
          name: firstMediaInfo?.fileName || '',
          url: firstMediaInfo?.fileUrl || '',
          key: firstMediaInfo?.key || '',
          mediaId: firstMediaInfo?._id || '',
          size: firstMediaInfo?.fileSize || '',
        },
        expiryDate: media.expiryDate
          ? moment(media.expiryDate, ['MM/DD/YYYY HH:mm:ss', 'DD/MM/YYYY HH:mm:ss']).toDate()
          : null,
        licenseId: media.licenseId,
        name: license.name,
        inspectorId: userId,
        addedById: userId,
        isPreUploaded: true,
        _id: media._id,
        simproLicenseAttachmentId: media?.simproLicenseAttachmentId,
        simproLicenseId: media?.simproLicenseId,
      };
    });

    setDocuments(prev => {
      if (Object.keys(prev).length > 0) {
        hasHydratedDocumentsRef.current = true;
        return prev;
      }
      hasHydratedDocumentsRef.current = true;
      return {...initialDocs};
    });
  }, [inspectorMedias, licensess, userId]);

  const handlePickAndUpload = async license => {
    if (isOffline) {
      toast.show('You are currently offline. Please reconnect to the internet to continue chat.', {
        type: 'warning',
        placement: 'top',
      });
      return;
    }
    const document = await pickDocument();
    const existing = documents[license.name];
    const isSameAsOld =
      existing &&
      existing.file &&
      existing.isPreUploaded &&
      !existing.file.uri &&
      existing.file.name === document.name &&
      (existing.file.key || existing.file.url);

    setDocuments(prev => ({
      ...prev,
      [license.name]: {
        ...prev[license.name],
        file: {
          name: document.name,
          size: document.size,
          type: document.type,
          uri: document.uri,
        },
        licenseId: license._id,
        name: license.name,
        inspectorId: userId,
        addedById: userId,
        status: 'uploaded',
        createdAt: new Date(),
        updateAt: new Date(),
        isPreUploaded: isSameAsOld,
      },
    }));
  };

  const handleDelete = async (license, doc) => {
    if (isOffline) {
      toast.show('You are currently offline. Please reconnect to the internet to continue chat.', {
        type: 'warning',
        placement: 'top',
      });
      return;
    }
    try {
      setMainLoading(true);

      // If local file is not yet uploaded, just remove from local state
      if (!doc.isPreUploaded && (!doc.file?.key || doc.file?.url?.includes('offerconnectassets.s3'))) {
        setDocuments(prev => {
          const copy = {...prev};
          delete copy[license.name];
          return copy;
        });
        setMainLoading(false);
        return;
      }

      const {token} = await getUserIdAndToken();
      const key = doc.file.key;
      const simproInspectorId = userData.getusers.users.profile.externalInspectorId;
      const deletePayload = {
        employeeID: simproInspectorId,
        licenceID: doc?.simproLicenseId,
      };

      if (doc?.simproLicenseId && doc?.simproLicenseAttachmentId) {
        if (isContractor) {
          await deleteContractorLicense(deletePayload).unwrap();
          deletePayload.fileID = doc?.simproLicenseAttachmentId;
          await deleteContractorLicenseMedia(deletePayload).unwrap();
        } else {
          await deleteLicense(deletePayload).unwrap();
          deletePayload.fileID = doc?.simproLicenseAttachmentId;
          await deleteLicenseMedia(deletePayload).unwrap();
        }
      }

      let deleteMediaRes;
      let deleteInspectorMediaRes;
      if (doc.file.mediaId) {
        deleteMediaRes = await Client.mutate({
          mutation: AllGraphqlConstant.DELETE_MEDIA_MUTATION,
          variables: {id: doc.file.mediaId},
        });
      }
      if (doc._id) {
        deleteInspectorMediaRes = await Client.mutate({
          mutation: AllGraphqlConstant.DELETE_INSPECTOR_MEDIA,
          variables: {id: doc._id},
        });
      }
      if (deleteMediaRes && deleteInspectorMediaRes) {
        await removeFileFromS3({body: {key}, token});
      }

      setDocuments(prev => {
        const copy = {...prev};
        delete copy[license.name];
        return copy;
      });

      toast.show('Document deleted successfully.', {type: 'success', placement: 'top'});
      await refetchJOBMedia();
      setMainLoading(false);
    } catch (error) {
      const errorMessage =
        safeFirst(error?.response?.data?.errors)?.message ||
        safeFirst(error?.data?.errors)?.message ||
        error?.data?.message ||
        error?.message ||
        'Something went wrong while deleting documents.';
      setMainLoading(false);
      toast.show(errorMessage, {type: 'danger', placement: 'top'});
    }
  };

  const handleDateChange = (event, selectedDate, license) => {
    if (isOffline) {
      toast.show('You are currently offline. Please reconnect to the internet to continue chat.', {
        type: 'warning',
        placement: 'top',
      });
      return;
    }
    if (!selectedDate) return;
    const parsedDate = new Date(selectedDate);
    setDocuments(prev => ({
      ...prev,
      [license.name]: {
        ...prev[license.name],
        expiryDate: parsedDate,
      },
    }));
    setValidationErrors(prev => {
      const updatedErrors = {...prev};
      delete updatedErrors[license.name];
      return updatedErrors;
    });
  };

  const getUserIdAndToken = async () => {
    const [userId, token] = await Promise.all([AsyncStorage.getItem('userId'), AsyncStorage.getItem('userToken')]);
    return {userId, token};
  };

  const parseDate = dateString => {
    const [datePart, timePart] = dateString.split(' ');
    const [month, day, year] = datePart.split('/');
    return new Date(`${year}-${month}-${day}T${timePart}`);
  };

  const validateDocuments = (licensess, documents) => {
    const errors = {};
    licensess.forEach(license => {
      const doc = documents[license.name];
      if (license.willExpire && doc?.file && !doc?.expiryDate) {
        errors[license.name] = 'Expiry date required';
      } else if (doc?.expiryDate && !doc?.file) {
        errors[license.name] = 'Upload required license';
      }
    });
    return errors;
  };

  const uploadDocumentsToS3 = async token => {
    return await Promise.all(
      Object.entries(documents).map(async ([name, doc]) => {
        if (doc.isPreUploaded || !doc.file?.uri) return null;
        const formData = new FormData();
        formData.append('file', {
          uri: Platform.OS === 'ios' ? doc.file.uri.replace('file://', '') : doc.file.uri,
          type: doc.file.type,
          name: doc.file.name,
        });
        const uploadResponse = await uploadFile({body: formData, token}).unwrap();
        const license = licensess.find(l => l.name === name);

        return {
          uploadData: uploadResponse?.data,
          docContext: {
            licenseId: doc?.licenseId,
            expiryDate: license?.willExpire ? doc?.expiryDate || null : undefined,
            createdById: userId,
            createdAt: new Date(),
            addedById: userId,
            inspectorId: userId,
            updateAt: new Date(),
            status: 'uploaded',
            licenseName: license?.name,
            documentFileName: doc.file.name,
          },
        };
      }),
    );
  };

  const syncWithSimproAndSave = async (uploads, userData) => {
    const validUploads = [];
    const simproInspectorId = userData.getusers.users.profile.externalInspectorId;

    for (const item of uploads) {
      if (!item) continue;
      const {uploadData, docContext} = item;
      try {
        const base64Data = await convertMainRemoteFileToBase64(uploadData.location);
        const simproApiLicensePayload = {
          Name: docContext.documentFileName ?? uploadData?.fileName,
          Ref: docContext.licenseName,
          ...(docContext.expiryDate && {
            ExpiryDate: parseDate(safeSplitFirst(new Date(docContext.expiryDate).toISOString(), 'T')),
          }),
        };
        const simproAttachmentDataPayload = {
          Filename: docContext.documentFileName ?? uploadData?.fileName,
          Base64Data: base64Data,
        };

        let simproLicenseResponse;

        if (isContractor) {
          simproLicenseResponse = await createContractorLicense({
            contractorId: simproInspectorId,
            requestBody: simproApiLicensePayload,
          });
        } else {
          simproLicenseResponse = await createLicense({
            employeeID: simproInspectorId,
            requestBody: simproApiLicensePayload,
          }).unwrap();
        }

        let simproAttachmentData;

        if (isContractor) {
          simproAttachmentData = await updateContractorMediaLicense({
            contractorId: simproInspectorId,
            licenceID: simproLicenseResponse?.ID,
            requestBody: simproAttachmentDataPayload,
          });
        } else {
          simproAttachmentData = await updateMediaLicense({
            employeeID: simproInspectorId,
            licenceID: simproLicenseResponse?.ID,
            requestBody: simproAttachmentDataPayload,
          }).unwrap();
        }

        if (simproLicenseResponse && simproAttachmentData) {
          const payload = {
            inspectorMedia: {
              mediaInfo: [
                {
                  key: uploadData?.key,
                  fileUrl: uploadData?.location,
                  fileType: uploadData?.mimetype,
                  fileSize: uploadData?.size?.toString(),
                  fileName: docContext.documentFileName ?? uploadData?.fileName,
                  fileExtension: uploadData?.extension,
                  version: uploadData?.version,
                  createdById: docContext.createdById,
                  createdAt: docContext.createdAt,
                },
              ],
              licenseId: docContext.licenseId,
              ...(docContext.expiryDate && {expiryDate: docContext.expiryDate}),
              updateAt: docContext.updateAt,
              createdAt: docContext.createdAt,
              addedById: docContext.addedById,
              inspectorId: docContext.inspectorId,
              status: docContext.status,
              simproLicenseId: simproLicenseResponse?.ID?.toString(),
              simproLicenseAttachmentId: simproAttachmentData?.ID,
            },
          };
          // Create Inspector Media
          const createMediaResponse = await Client.mutate({
            mutation: AllGraphqlConstant.CREATE_INSPECTOR_MEDIA,
            variables: payload,
          });

          validUploads.push({
            uploadData,
            docContext: {
              ...docContext,
              simproLicenseId: simproLicenseResponse?.ID?.toString(),
              simproLicenseAttachmentId: simproAttachmentData?.ID,
              _id: createMediaResponse.data.createinspectorMedia.inspectorMedia._id,
              mediaId: safeFirst(createMediaResponse.data.createinspectorMedia?.inspectorMedia?.mediaIds),
            },
          });
        } else {
          toast.show('Simpro license sync failed. Skipping entry.', {type: 'danger', placement: 'top'});
        }
      } catch (error) {
        toast.show('Error syncing document with Simpro.', {type: 'danger', placement: 'top'});
      }
    }

    return validUploads;
  };

  const updateDocumentState = uploads => {
    const updatedDocs = {...documents};
    uploads.forEach(({uploadData, docContext}) => {
      const license = licensess.find(l => l._id === docContext.licenseId);
      if (!license) return;
      updatedDocs[license.name] = {
        ...updatedDocs[license.name],
        file: {
          name: docContext?.documentFileName,
          url: uploadData?.location,
          key: uploadData?.key,
          mediaId: docContext?.mediaId || '',
          size: uploadData?.size || '',
        },
        expiryDate: updatedDocs[license.name]?.expiryDate ?? null,
        isPreUploaded: true,
        uri: undefined,
        simproLicenseId: docContext?.simproLicenseId || null,
        simproLicenseAttachmentId: docContext?.simproLicenseAttachmentId || null,
        _id: docContext._id,
      };
    });
    return updatedDocs;
  };

  const handleSubmit = async () => {
    if (isOffline) {
      toast.show('You are currently offline. Please reconnect to the internet to continue chat.', {
        type: 'warning',
        placement: 'top',
      });
      return;
    }
    try {
      setMainLoading(true);
      const errors = validateDocuments(licensess, documents);
      setValidationErrors(errors);
      if (Object.keys(errors).length > 0) {
        toast.show('Please fill all required expiry dates.', {type: 'danger', placement: 'top'});
        setMainLoading(false);
        return;
      }

      const {token, userId} = await getUserIdAndToken();
      const uploads = await uploadDocumentsToS3(token);

      const synced = await syncWithSimproAndSave(uploads, userData);

      const updatedDocs = updateDocumentState(synced);
      setDocuments(updatedDocs);

      await refetchJOBMedia();
      if (updatedDocs && uploads?.length > 0 && synced) {
        toast.show('Document uploaded successfully.', {type: 'success', placement: 'top'});
      }
    } catch (error) {
      toast.show('Something went wrong during document submission.', {type: 'danger', placement: 'top'});
    } finally {
      setMainLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.flex1, {backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor}]}>
      <CommonAppBarHeader title={translations?.licenseTitle} navigation={navigation} showShadow disable={isLoading} />
      {isLoading ? (
        <LoadingScreen />
      ) : (
        <ScrollView contentContainerStyle={mainSection}>
          <Text style={heading}>{translations?.uploadLicenseDocuments}</Text>
          {licensess?.map(license => {
            const doc = documents[license.name] || {};
            return (
              <View key={license._id} style={container}>
                <View style={main}>
                  <Text style={title}>{license.name}</Text>
                  {/* <View style={buttonMain}>
                    {doc?.file && (
                      <TouchableOpacity onPress={() => handleDelete(license, doc)}>
                        <TrashIcon big={true} />
                      </TouchableOpacity>
                    )}
                  </View> */}
                </View>
                <View style={subMain}>
                  {doc?.file ? (
                    <File
                      file={doc?.file}
                      callback={() => handleDelete(license, doc)}
                      textStyle={{color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor}}
                      containerStyle={fileStyle}
                    />
                  ) : (
                    <TouchableOpacity onPress={() => handlePickAndUpload(license)} style={uploadButton}>
                      <UploadIcon color={theme.colors.whiteColor} />
                      <Text style={uploadButtonText}>{translations?.uploadDocument}</Text>
                    </TouchableOpacity>
                  )}
                  {license.willExpire && (
                    <View style={marginStyle}>
                      <CustomDatePicker
                        placeholder={translations?.expiryDateText}
                        mode={'date'}
                        value={doc.expiryDate}
                        onChange={date => handleDateChange(null, date, license)}
                        error={validationErrors[license.name]}
                        isDisabled={doc?.isPreUploaded}
                      />
                      {validationErrors[license.name] && (
                        <Text style={errorStyle}>{validationErrors[license.name]}</Text>
                      )}
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
      <View style={buttonMainStyle}>
        <Button
          mode="contained"
          onPress={handleSubmit}
          labelStyle={[
            {...theme.fonts.ttCommonsProSemiNormal},
            {color: theme.dark ? theme.colors.whiteColor : theme.colors.whiteColor},
          ]}
          style={styles.btnStyle}
          loading={isLoading}
          compact={true}>
          {translations?.submitDocument ?? 'Submit Documents'}
        </Button>
      </View>
    </SafeAreaView>
  );
};

export default DocumentSelectionScreen;
