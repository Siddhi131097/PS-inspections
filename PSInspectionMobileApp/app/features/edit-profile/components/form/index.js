import React, { useEffect, useMemo, useRef } from 'react';
import { ScrollView, View } from 'react-native';
import { Button, HelperText, TextInput, useTheme } from 'react-native-paper';

import * as Yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';

import { useToast } from 'react-native-toast-notifications';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

import AbnIcon from '../../../../assets/SVG/AbnIcon';
import CompanyIcon from '../../../../assets/SVG/CompanyIcon';
import AddressIcon from '../../../../assets/SVG/AddressIcon';
import EmailIcon from '../../../../assets/SVG/EmailIcon';
import PhoneIcon from '../../../../assets/SVG/PhoneIcon';
import UserIcon from '../../../../assets/SVG/UserIcon';

import CustomBottomSheetModal from '../../../../shared/commonComponents/customBottomSheetModal';
import BottomSheetHeader from '../../../../shared/commonComponents/bottomSheetHeader';

import UserProfile from '../../../../shared/commonComponents/userprofile';
import ControlledDatePicker from '../../../create-job/components/controlledDatePicker';

import AllGraphqlConstant from '../../../../shared/graphQl/allGraphQlConstants';

import { useLazyQuery, useMutation } from '@apollo/client';
import { setUserDetails } from '../../../../shared/store/userSlice';
import { useRemoveFileFromS3Mutation, useUploadFileMutation } from '../../../../shared/api/authServices';
import {
  useUpdateCompanyCustomerMutation,
  useUpdateContractorMutation,
  useUpdateIndividualCustomerMutation,
  useUpdateInspectorMutation,
} from '../../../../shared/api/simproServices';
import UploadIcon from '../../../../assets/SVG/UploadIcon';
import MarkerIcon from '../../../../assets/SVG/MarkerIcon';
import LogoHeader from '../../../../shared/commonComponents/logoHeader';
import useIsOffline from '../../../../shared/hooks/useIsOffline';
import useManualOfflineMode from '../../../../shared/hooks/useManualOfflineMode';
import { safeFirst } from '../../../../shared/utils/helper/safeArrayAccess';

const createValidationSchema = (translations, isBusinessCustomer, onlyName) => {
  const baseSchema = {
    // address: Yup.string().required(translations?.addressRequired),
    // email: Yup.string().required(translations?.emailRequired).email(translations?.enterValidEmail),
    phoneNumber: Yup.string()
      .required(translations?.numberRequired || 'Phone number is required')
      .matches(/^[0-9]{9,15}$/, translations?.enterValidPhoneNumber || 'Enter a valid phone number')
  };

  // if (onlyName) {
  //   baseSchema.name = Yup.string().required(translations?.nameRequired);
  // } else {
  //   baseSchema.firstName = Yup.string().required(translations?.firstNameRequired);
  //   baseSchema.lastName = Yup.string().required(translations?.lastnameRequired);
  // }

  // if (isBusinessCustomer) {
  //   baseSchema.companyName = Yup.string().required(translations?.companyNameRequired);
  //   baseSchema.abn = Yup.string().required(translations?.abnRequired);
  // }

  return Yup.object().shape(baseSchema);
};

export default function EditProfileForm({ navigation }) {
  const dispatch = useDispatch();
  const userDetails = useSelector(state => state.users.userDetails);
  const isContractor = userDetails?.profile?.externalRole === "contractor";
  
  const {isManualOffline} = useManualOfflineMode();
  const isCurrentUserNotInspector = userDetails?.roles !== 'inspector';
  const networkOffline = useIsOffline(isManualOffline);
  const isOfflineCheck = useIsOffline();
  const isOffline = isCurrentUserNotInspector ? isOfflineCheck : isManualOffline || networkOffline;
  
  const isCurrentUserInspector = userDetails?.roles === 'inspector';
  const simproInspectorId = userDetails?.profile?.externalInspectorId;
  const isBusinessCustomer = userDetails?.profile?.customerType === 'Business';

  const toast = useToast();
  const theme = useTheme();

  const { rawTranslations, appLanguage } = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const onlyName = userDetails?.profile?.name;
  const iconColor = theme.dark ? theme.colors.whiteColor : theme.colors.blackColor;

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
    getValues,
    reset,
  } = useForm({
    resolver: yupResolver(createValidationSchema(translations, isBusinessCustomer, onlyName)),
  });
  const profilePictureFromDb = userDetails?.userProfilePic;

  const [updateUserMutation, { loading: updateUserMutationLoading }] = useMutation(AllGraphqlConstant.UPDATE_USER);
  const [getUserProfile, { data: refreshedUser, loading: getUserLoading }] = useLazyQuery(
    AllGraphqlConstant.GET_USER_PROFILE,
  );
  const [uploadFile, { isLoading: uploadFileLoading }] = useUploadFileMutation();
  const [removeFileFromS3Mutation, { isLoading: removeFileLoading }] = useRemoveFileFromS3Mutation();
  const [deleteMedia, { loading: deleteMediaLoading }] = useMutation(AllGraphqlConstant.DELETE_MEDIA_MUTATION);
  const [updateCompanyCustomer, { isLoading: customerUpdateLoading }] = useUpdateCompanyCustomerMutation();
  const [updateIndividualCustomer, { isLoading: individualCustomerLoading }] = useUpdateIndividualCustomerMutation();

  const [updateInspectorInSimproMutation, { isLoading: updateInspectorLoading }] = useUpdateInspectorMutation();
  const [updateContractorInSimproMutation, { isLoading: updateContractorLoading }] = useUpdateContractorMutation();

  const isLoading = [
    updateUserMutationLoading,
    uploadFileLoading,
    removeFileLoading,
    deleteMediaLoading,
    getUserLoading,
    customerUpdateLoading,
    individualCustomerLoading,
    updateInspectorLoading,
    updateContractorLoading
  ].some(Boolean);

  const bottomSheetModalRef = useRef(null);
  const unsavedChangesBottomSheetRef = useRef(null);
  const oldProfilePicRef = useRef(null);

  const componentStyles = useThemedStyles(createComponentStyles);

  const {
    formContainer,
    inputWrapper,
    input,
    updateButton,
    updateButtonLabel,
    bottomSheetActionButtonsContainer,
    actionButton,
    buttonFontStyle,
    outlineButtonBorder,
    bottomSheetMainContainer,
    buttonContentStyle,
    marginBottom0,
    container,
    flex1,
  } = componentStyles || {};

  const values = getValues();

  const commonFormFields = [
    { name: 'email', label: 'email', icon: <EmailIcon color={iconColor} />, disabled: true },
    { name: 'phoneNumber', label: 'phoneNumber', icon: <PhoneIcon color={iconColor} />, keyboardTypes: 'phone-pad', maxLength: 15 },
    { name: 'address', label: 'addressSuburb', icon: <AddressIcon color={iconColor} />, disabled: true, multiline: true },
  ];

  const businessCustomerFields = [
    { name: 'companyName', label: 'companyName', icon: <CompanyIcon color={iconColor} />, disabled: true },
    { name: 'abn', label: 'abnNumber', icon: <AbnIcon color={iconColor} />, disabled: true },
  ];

  let conditionBasedName = []

  if (userDetails?.profile?.firstName || userDetails?.profile?.lastName) {
    conditionBasedName.push(
      { name: 'firstName', label: 'firstName', icon: <UserIcon color={iconColor} />, },
      { name: 'lastName', label: 'lastName', icon: <UserIcon color={iconColor} />, },
    )
  } else if (userDetails?.profile?.name) {
    conditionBasedName.push(
      { name: 'name', label: 'name', icon: <UserIcon color={iconColor} /> }
    )
  }

  // // Role-specific fields
  // const userSpecificFields = [
  //   {name: 'contractDocument', label: 'contractDocument', type: 'file'},
  //   {name: 'contractExpiryDate', label: 'contractExpiryDate', icon: CalendarIcon, type: 'date'},
  // ];

  // const inspectorSpecificFields = [
  //   {name: 'licenseDocument', label: 'license', type: 'file'},
  //   {name: 'licenseExpiryDate', label: 'licenseExpiryDate', icon: CalendarIcon, type: 'date'},
  // ];

  // Combine common fields with role-specific fields
  // const formFields = [...commonFormFields, ...(isCurrentUserInspector ? inspectorSpecificFields : userSpecificFields)];
  const formFields = [...(conditionBasedName), ...commonFormFields, ...(isBusinessCustomer ? businessCustomerFields : [])];

  const handleOpenBottomSheet = () => {
    bottomSheetModalRef.current?.present();
  };

  const handleCancel = () => {
    bottomSheetModalRef.current?.dismiss();
  };

  const handleCloseUnsavedChangesBottomSheet = () => {
    unsavedChangesBottomSheetRef.current?.dismiss();
  };

  const uploadPhoto = async (file, token) => {
    const formData = new FormData();
    formData.append('file', {
      uri: file?.path ?? file?.uri,
      type: file?.mime ?? file?.type,
      name: file?.filename ?? file?.name,
    });
    return (await uploadFile({ body: formData, token }))?.data;
  };

  const removeFileFromS3 = async mediaKey => {
    try {
      const token = await AsyncStorage.getItem('userToken');

      const requestBody = {
        key: mediaKey?.body?.key ?? mediaKey,
      };

      return await removeFileFromS3Mutation({ body: requestBody, token }).unwrap();
    } catch (error) {
      throw error
    }
  };

  const handleImmediateImageUpload = async (file) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const userId = await AsyncStorage.getItem('userId');

      const isNewPhoto = file?.path !== oldProfilePicRef.current?.s3Response?.fileUrl;

      if (!isNewPhoto) return;

      const photoToRemoveFromS3 = oldProfilePicRef.current?.s3Response?.key;
      const mediaToRemoveFromDB = oldProfilePicRef.current?.deleteMediaId;

      if (photoToRemoveFromS3) {
        await Promise.all([
          removeFileFromS3({ body: { key: photoToRemoveFromS3 }, token }),
          deleteMedia({ variables: { id: mediaToRemoveFromDB } }),
        ]);
      }

      const uploadProfilePicResponse = await uploadPhoto(file, token);

      const profilePicture_SET = {
        fileName: uploadProfilePicResponse?.data?.fileName,
        fileExtension: uploadProfilePicResponse?.data?.extension,
        key: uploadProfilePicResponse?.data?.key,
        fileUrl: uploadProfilePicResponse?.data?.location,
        fileType: uploadProfilePicResponse?.data?.mimetype,
        fileSize: String(uploadProfilePicResponse?.data?.size),
        version: uploadProfilePicResponse?.data?.version,
      };

      await updateUserMutation({
        variables: {
          id: userId,
          updates: {
            profile_UPDATE: {
              profilePicture_SET,
            },
          },
        },
      });

      // Refresh redux
      const refreshed = await getUserProfile({ variables: { id: userId } });
      const user = refreshed?.data?.getusers?.users;
      dispatch(setUserDetails(Array.isArray(user) ? safeFirst(user) : user));

      toast.show(translations?.profileUpdated, { type: 'success', placement: 'top' });
    } catch (err) {
      throw err
    }
  };

  const handleSaveData = async bottomSheetName => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const token = await AsyncStorage.getItem('userToken');
      const fullName = values.name ? values.name : `${values?.firstName} ${values?.lastName}`;
      const firstName = values?.firstName || values.name;

      let profileUpdates = {
        // ...(firstName && { firstName: firstName }),
        // ...(values?.lastName && {lastName: values?.lastName}),
        mobileNumber: values?.phoneNumber,
      };

      let updates = {
        // companyData_SET: {
        //   name: values?.companyName,
        //   abn: values?.abn,
        // },
        profile_UPDATE: profileUpdates
      };

      const simproApiInspectorPayload = {
        Name: fullName,
        // Address: {
        //   Address: values?.address,
        // },
        PrimaryContact: {
          // Email: values?.email,
          CellPhone: String(values?.phoneNumber),
        },
      };

      let simproAPiPayload = {
        customerID: userDetails?.profile?.externalCustomerId,
        body: {
          Phone: values?.phoneNumber,
          Address: {
            Address: values?.address,
          },
        },
      };

      if (isCurrentUserInspector) {
        if (isContractor) {
          await updateContractorInSimproMutation({
            contractorID: simproInspectorId,
            requestBody: simproApiInspectorPayload,
          })
        } else {
          await updateInspectorInSimproMutation({
            inspectorId: simproInspectorId,
            requestBody: simproApiInspectorPayload,
          }).unwrap();
        }
      }

      if (!isNaN(parseInt(userDetails?.profile?.externalCustomerId))) {
        if (isBusinessCustomer) {
          simproAPiPayload.body.CompanyName = values?.companyName;
          await updateCompanyCustomer(simproAPiPayload).unwrap();
        } else {
          simproAPiPayload.body.GivenName = values?.firstName;
          simproAPiPayload.body.FamilyName = values?.lastName;
          await updateIndividualCustomer(simproAPiPayload).unwrap();
        }
      }

      const updateUserResponse = await updateUserMutation({ variables: { id: userId, updates: updates } });

      if (updateUserResponse) {
        const refreshed = await getUserProfile({ variables: { id: userId } });
        const user = refreshed?.data?.getusers?.users;
        dispatch(setUserDetails(Array.isArray(user) ? safeFirst(user) : user));
        toast.show(translations?.profileUpdated, { type: 'success', placement: 'top' });

        bottomSheetName === 'saveChanges'
          ? isCurrentUserInspector
            ? navigation.reset({
              index: 0,
              routes: [{ name: 'ProfileTab', params: { screen: 'EditProfile', params: { userId: userDetails?._id } } }],
            })
            : navigation.reset({
              index: 0,
              routes: [{ name: 'EditProfile', params: { userId: userDetails?._id } }],
            })
          : navigation.navigate('EditAddressUserProfile', {
            userId: userDetails?._id,
          });
      }
    } catch (error) {
      console.log('error: ', error);
    } finally {
      handleCancel();
      handleCloseUnsavedChangesBottomSheet();
    }
  };

  const onSubmit = async data => {
    try {
      // * Open Bottom Sheet Modal
      handleOpenBottomSheet();
    } catch (error) {
      console.log('error: ', error);
    }
  };

  const handleUpdateAddressNavigation = () => {
    if (isDirty) {
      // Show a bottom sheet or alert to confirm navigation
      unsavedChangesBottomSheetRef.current?.present();
    } else {
      navigation.navigate('EditAddressUserProfile', {
        userId: userDetails?._id,
      });
    }
  };

  useEffect(() => {
    const { emails, profile, company } = userDetails || {};
    const { address, contractEndDate, firstName, lastName, mobileNumber, name } = profile || {};

    oldProfilePicRef.current = {
      deleteMediaId: profile?.profilePictureId ?? '',
      s3Response: profilePictureFromDb ?? null,
    };

    const defaultValues = {
      firstName: firstName ?? '',
      lastName: lastName ?? '',
      name: name ?? '',
      email: safeFirst(emails)?.address ?? '',
      phoneNumber: mobileNumber ?? '',
      companyName: company?.name ?? '',
      abn: company?.abn ?? '',
      address: address?.address || 'No address given',
      profilePicture: profilePictureFromDb ?? null,
    };

    // Add role-specific default values
    if (isCurrentUserInspector) {
      defaultValues.licenseExpiryDate = profile?.licenseExpiryDate ?? '';
      defaultValues.license = profile?.license ?? null;
    } else {
      defaultValues.contractExpiryDate = profile?.contractEndDate ?? '';
      defaultValues.contractDocument = profile?.contractDocument ?? null;
    }

    reset(defaultValues);
  }, [userDetails, reset, profilePictureFromDb, isCurrentUserInspector]);

  useEffect(() => {
    if (refreshedUser?.getusers?.users) {
      const user = refreshedUser?.getusers?.users;
      dispatch(setUserDetails(Array.isArray(user) ? safeFirst(user) : user));
    }
  }, [refreshedUser]);

  // useEffect(() => {
  //   const userHasUploadedContract = userDetails?.customerMedias?.[0]?.medias?.[0];
  // }, [userDetails]);

  return (
    <>
      {isCurrentUserInspector && (
        <LogoHeader
          navigation={navigation}
          showShadow
          showNotificationIcon={false}
          showSaveButton={true}
          callback={handleSubmit(onSubmit)}
          isLoading={isLoading}
        />
      )}
      <View style={[container, flex1]}>
        <ScrollView
          contentContainerStyle={{padding: 20, paddingBottom: 160}}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}>
          {/* User Profile */}
          <Controller
            control={control}
            name="profilePicture"
            render={({field: {onChange, value}}) => (
              <UserProfile profilePhoto={value} onChange={onChange} handleImageUpload={handleImmediateImageUpload} />
            )}
          />
          {/* <UserProfile /> */}
          <View style={[formContainer]}>
            {formFields?.map(
              ({
                name,
                label,
                icon,
                secureTextEntry = false,
                disabled = false,
                type,
                multiline = false,
                keyboardTypes,
                maxLength,
              }) => {
                if (type === 'date') {
                  return (
                    <View key={name} style={[inputWrapper]}>
                      <ControlledDatePicker
                        control={control}
                        name={name}
                        error={errors?.[name]}
                        label={translations?.[label]}
                      />
                    </View>
                  );
                }

                // if (type === 'file') {
                //   return (
                //     <View key={name}>
                //       <Controller
                //         control={control}
                //         name={name}
                //         render={({field: {onChange, value}}) => (
                //           <FileUpload
                //             label={translations?.[label]}
                //             iconLabel={translations?.clickToUpload}
                //             value={value}
                //             onFileChange={onChange}
                //           />
                //         )}
                //       />
                //     </View>
                //   );
                // }

                return (
                  <View key={name} style={inputWrapper}>
                    <Controller
                      control={control}
                      name={name}
                      defaultValue=""
                      render={({field: {onChange, value}}) => {
                        // Handle address field specifically - show "No address given" when value is null, undefined, or empty
                        const displayValue =
                          name === 'address'
                            ? value === null || value === undefined || value === '' || value === 'undefined'
                              ? 'No address given'
                              : value
                            : value;
                        return (
                          <>
                            <TextInput
                              label={translations?.[label]}
                              left={<TextInput.Icon icon={() => icon} />}
                              style={input}
                              textColor={theme.dark ? theme.colors.whiteColor : theme.colors.blackColor}
                              value={displayValue}
                              onChangeText={onChange}
                              error={!!errors[name]}
                              mode="outlined"
                              secureTextEntry={secureTextEntry}
                              disabled={disabled}
                              multiline={multiline}
                              keyboardType={keyboardTypes}
                              maxLength={maxLength}
                            />

                            {errors[name] && <HelperText type="error">{errors?.[name]?.message}</HelperText>}
                          </>
                        );
                      }}
                    />
                  </View>
                );
              },
            )}
            {/* Update Address User Profile Button */}
            <View style={componentStyles.btnWrapper}>
              <Button
                mode="outlined"
                style={[
                  marginBottom0,
                  componentStyles.btnMain,
                  isOffline && {backgroundColor: theme.colors.gray1, borderColor: theme.colors.gray1},
                ]}
                labelStyle={[componentStyles.btnLabel, isOffline && {color: theme.colors.whiteColor}]}
                onPress={handleUpdateAddressNavigation}
                disabled={isOffline}
                icon={() => (
                  <View>
                    <MarkerIcon color={isOffline ? theme.colors.whiteColor : theme.colors.secondary} />
                  </View>
                )}
                compact={true}>
                {translations?.updateAddressUserProfile}
              </Button>
            </View>
            {/* Upload License Document Button */}
            {userDetails?.roles === 'inspector' && (
              <View>
                <Button
                  mode="outlined"
                  labelStyle={[buttonFontStyle]}
                  style={[componentStyles.btnStyle, isOffline && {borderColor: theme.colors.gray1}]}
                  onPress={() => navigation.navigate('DocumentSelection')}
                  // disabled={isOffline}
                  icon={() => (
                    <View style={componentStyles.uploadIconWrap}>
                      <UploadIcon color={theme.colors.primary} />
                    </View>
                  )}
                  compact={true}>
                  {translations?.uploadLicenseDocument}
                </Button>
              </View>
            )}
            {/* Upload Contract Document Button */}
            {/* Upload Contract Document */}
            {/* <View>
          <FileUpload
            label={translations?.contractDocument}
            message={translations?.fileUploadConstraint}
            iconLabel={translations?.clickToUpload}
          />
        </View> */}

            {/* <View>
          <ControlledDatePicker
            control={control}
            name="inspectionDateTime"
            error={errors?.inspectionDateTime}
            label={translations?.contractExpiryDate}
          />
          {errors?.inspectionDateTime && <HelperText type="error">{errors?.inspectionDateTime}</HelperText>}
        </View> */}
          </View>
          {/* Update Button */}
          <View style={componentStyles.btnWrap}>
            {!isCurrentUserInspector && (
              <Button
                mode="contained"
                style={updateButton}
                labelStyle={updateButtonLabel}
                onPress={handleSubmit(onSubmit)}
                compact={true}>
                {translations?.update}
              </Button>
            )}
          </View>
        </ScrollView>
        {/* Save Changes Bottom Sheet */}
        <CustomBottomSheetModal ref={bottomSheetModalRef} withBottomSheetView={true}>
          <View style={bottomSheetMainContainer}>
            <BottomSheetHeader
              title={translations?.saveChanges}
              subText={translations?.updateChangesConfirmationMessage}
            />

            <View style={bottomSheetActionButtonsContainer}>
              <Button
                mode="contained"
                style={[actionButton]}
                contentStyle={buttonContentStyle}
                labelStyle={buttonFontStyle}
                onPress={handleCancel}
                disabled={isOffline}
                compact={true}>
                {translations?.dontSave}
              </Button>

              <Button
                mode="outlined"
                style={[actionButton, outlineButtonBorder, isOffline && {borderColor: theme.colors.gray1}]}
                contentStyle={buttonContentStyle}
                labelStyle={buttonFontStyle}
                loading={isLoading}
                disabled={isOffline}
                onPress={() => handleSaveData('saveChanges')}
                compact={true}>
                {translations?.save}
              </Button>
            </View>
          </View>
        </CustomBottomSheetModal>
        {/* Unsaved Changes Bottom Sheet */}
        <CustomBottomSheetModal ref={unsavedChangesBottomSheetRef} withBottomSheetView={true}>
          <View style={bottomSheetMainContainer}>
            <BottomSheetHeader title={translations?.unSavedChanges} subText={translations?.unsavedChangesWarning} />

            <View style={bottomSheetActionButtonsContainer}>
              <Button
                mode="contained"
                style={[actionButton]}
                contentStyle={buttonContentStyle}
                labelStyle={buttonFontStyle}
                onPress={() => {
                  handleCloseUnsavedChangesBottomSheet();
                  navigation.navigate('EditAddressUserProfile', {
                    userId: userDetails?._id,
                  });
                }}
                compact={true}>
                {translations?.dontSave ?? "Don't Save"}
              </Button>

              <Button
                mode="outlined"
                style={[actionButton, outlineButtonBorder]}
                contentStyle={buttonContentStyle}
                labelStyle={buttonFontStyle}
                disabled={isOffline}
                loading={updateUserMutationLoading}
                onPress={() => handleSaveData('unsavedChanges')}
                compact={true}>
                {translations?.save ?? 'Save'}
              </Button>
            </View>
          </View>
        </CustomBottomSheetModal>
      </View>
    </>
  );
}
