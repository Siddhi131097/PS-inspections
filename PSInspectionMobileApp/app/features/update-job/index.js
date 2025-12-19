import React, {useCallback, useEffect} from 'react';
import {BackHandler, SafeAreaView, ScrollView, View} from 'react-native';
import {Button} from 'react-native-paper';

import {useFocusEffect} from '@react-navigation/native';

import {Controller, useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import moment from 'moment';

import PhotoSelection from '../create-job/components/photoSelection';
import FormFields from '../create-job/components/formFields';

import useThemedStyles from '../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';

import useUpdateJob from './hooks/useUpdateJob';
import {capitalizeFirstLetter} from '../../shared/utils/helper/function';
import {useSelector} from 'react-redux';
import FileUpload from '../../shared/commonComponents/fileUpload';
import LoadingScreen from '../../shared/commonComponents/loadingScreen';
import {useQuery} from '@apollo/client';
import AllGraphqlConstant from '../../shared/graphQl/allGraphQlConstants';
import CommonAppBarHeader from '../../shared/commonComponents/commonAppBarHeader';
import { safeFirst } from '../../shared/utils/helper/safeArrayAccess';

const createValidationSchema = (translations, isBusinessCustomer, isCurrentUserInspector) => {
  const baseSchema = {
    photos: Yup.array().min(1, translations?.uploadAtLeastOnePhoto),
    jobTitle: Yup.string().required(translations?.jobTitleRequired),
    jobType: Yup.mixed()
      .required(translations?.jobTypeRequired)
      .test('is-valid-job-type', translations?.selectJobType, value => value?.id && value?.value),
    inspectionDate: Yup.date()
      .required(translations?.inspectionDateRequired)
      .test('is-valid-date', translations?.invalidDate, value => value && moment(value, true).isValid()) // Ensures valid date
      .test('is-before', translations?.inspectionDateBeforeCompletionDate, function (value) {
        const inspectionCompletionTime = this.parent.inspectionCompletionTime;
        if (!value || !inspectionCompletionTime) {
          return true;
        } // Skip validation if any date is missing
        return moment(value).isBefore(moment(inspectionCompletionTime), 'day');
      }),
    // inspectionStartTime: Yup.date()
    //   .required(translations?.inspectionStartTimeRequired)
    //   .test('is-valid-time', translations?.invalidTime, value => value && moment(value, true).isValid()),
    // inspectionEndTime: Yup.date()
    //   .required(translations?.inspectionEndTimeRequired)
    //   .test('is-valid-time', translations?.invalidTime, value => value && moment(value, true).isValid())
    //   .test('is-after-start', translations?.endTimeAfterStartTime, function (value) {
    //     const startTime = this.parent.inspectionStartTime;

    //     if (!value || !startTime) {
    //       return true;
    //     }

    //     const startHours = moment(startTime).hours();
    //     const startMinutes = moment(startTime).minutes();
    //     const endHours = moment(value).hours();
    //     const endMinutes = moment(value).minutes();

    //     if (endHours > startHours) {
    //       return true;
    //     } else if (endHours === startHours) {
    //       return endMinutes > startMinutes;
    //     }
    //     return false;
    //   }),
    inspectionCompletionTime: Yup.date()
      .required(translations?.inspectionCompletionTimeRequired)
      .test('is-valid-date', translations?.invalidDate, value => value && moment(value, true).isValid()) // Ensures valid date
      .test('is-after', translations?.completionDateAfterInspectionDate, function (value) {
        const inspectionDate = this.parent.inspectionDate;
        if (!value || !inspectionDate) {
          return true;
        } // Skip validation if any date is missing
        return moment(value).isSameOrAfter(moment(inspectionDate), 'day');
      }),
    additionalNotes: Yup.string(),
    jobDescription: Yup.object({
      parent: Yup.object({
        id: Yup.string().required(),
        value: Yup.string().required('Please select Installation Type'),
      }).required('Required Installation Type'),
    }).typeError(translations?.jobDescriptionMustBeObject || 'Please select a valid Installation Type'),
  };

  const businessCustomer = {
    // documents: Yup.array().min(1, 'Upload Document'),
    workOrderNumber: Yup.string().required('Work order number is required'),
  };

  if (isCurrentUserInspector) {
    return Yup.object().shape({});
  }

  if (isBusinessCustomer) {
    Object.assign(baseSchema, businessCustomer);
  }
  return Yup.object().shape(baseSchema);
};

export default function UpdateJobScreen({navigation, route}) {
  const {jobId, siteId} = route?.params || {};

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const userDetails = useSelector(state => state.users.userDetails);

  const isCurrentUserInspector = userDetails?.roles === 'inspector' || userDetails?.roles === 'admin';
  const isBusinessCustomer = userDetails?.profile?.customerType === 'Business';

  const {jobData, jobMedia, isLoading, originalMediaIdsRef, originalMediaKeysRef, onSubmit} = useUpdateJob(
    jobId,
    navigation,
    siteId,
  );

  const {
    control,
    handleSubmit,
    reset,
    trigger,
    formState: {errors},
  } = useForm({
    resolver: yupResolver(createValidationSchema(translations, isBusinessCustomer, isCurrentUserInspector)),
    mode: 'onChange',
    reValidateMode: 'onChange',
  });

  const { data: allDescriptionData } = useQuery(AllGraphqlConstant.GET_DESCRIPTION_TYPES);

  const componentStyles = useThemedStyles(createComponentStyles);
  const {container, buttonContainer, nextButtonLabel, nextButtonStyle, scrollContainer} = componentStyles || {};

  useEffect(() => {
    if (jobData || jobData?.getjobs?.jobs) {
      const {
        name,
        jobType,
        installationTypeId,
        dateIssued,
        dueDate,
        notes,
        preferredStartTime,
        preferredEndTime,
        stage,
        workOrderNo,
        status
      } = jobData?.getjobs?.jobs ? jobData?.getjobs?.jobs : jobData;

      const medias = jobMedia ? safeFirst(jobMedia?.alljobMedias?.jobMedias)?.medias : safeFirst(jobData?.jobData)?.medias;

      const documentMedias = jobMedia ? safeFirst(jobMedia?.alljobMedias?.jobMedias)?.medias : safeFirst(jobData?.jobData)?.medias;

      const selectedJobType = {
        id: jobType?._id ?? null,
        value: jobType?.typeName ?? '',
      };

      let photosFromDB = [];
      let documentsFromDB = [];

      // 🔄 If media exists, map it to the DB structure
      if (medias) {
        photosFromDB = medias
          .map(media => {
            if (media?.fileType === 'image/jpeg') {
              return {
                filename: media.fileName,
                mime: media.fileType,
                path: media.fileUrl,
                size: media.fileSize,
                id: media._id,
                key: media.key,
              };
            }
          })
          .filter(Boolean);
      }

      // 🔄 If document media exists, map it to the DB structure
      if (documentMedias) {
        documentsFromDB = medias
          .map(media => {
            if (media?.fileType === 'application/pdf') {
              return {
                name: media.fileName,
                mime: media.fileType,
                path: media.fileUrl,
                size: media.fileSize,
                id: media._id,
                key: media.key,
              };
            }
          })
          .filter(Boolean);
      }

      originalMediaIdsRef.current = medias?.map(media => media._id);
      originalMediaKeysRef.current = medias?.map(media => media.key);

      const installationTypes = allDescriptionData?.allinstallationTypess?.installationTypess || [];

      // const child = installationTypes.find(item => item._id === installationTypeId);
      // const parent = installationTypes.find(item => item._id === installationTypeId);

      const child = installationTypes.find(item => item._id === installationTypeId);
      let parent;
      if (child?.parentId !== 0) {
        parent = installationTypes.find(item => item._id === child?.parentId);
      }

      // 🔄 Reset the form with combined data
      reset({
        photos: photosFromDB ?? [],
        documents: documentsFromDB ?? [],
        jobTitle: name ?? '',
        jobType: selectedJobType ?? {},
        jobDescription: {
          parent: parent ?? child,
          ...(parent !== undefined && parent && {child: child}),
        },
        inspectionDate: dateIssued ? moment(dateIssued, 'MM/DD/YYYY HH:mm:ss').toDate() : null,
        inspectionStartTime: preferredStartTime ? new Date(preferredStartTime) : null,
        inspectionEndTime: preferredEndTime ? new Date(preferredEndTime) : null,
        inspectionCompletionTime: dueDate
          ? moment(dueDate, moment.ISO_8601, true).isValid()
            ? moment(dueDate).toDate()
            : moment(dueDate, 'MM/DD/YYYY HH:mm:ss').toDate()
          : null,
        additionalNotes: notes ?? '',
        jobStage: capitalizeFirstLetter(stage) ?? '',
        workOrderNumber: workOrderNo ?? '',
        jobStatus: { id: status?.ID, value: status?.Name }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobData, jobMedia, reset]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', function () {
        navigation.reset({
          index: 0,
          routes: [{name: 'HomeTab', params: {screen: 'JobDetails', params: {jobId: jobId}}}],
        });
        return true;
      });

      return () => subscription.remove();
    }, [navigation, jobId]),
  );

  return (
    <SafeAreaView style={container}>
      {/* <LogoHeader navigation={navigation} showShadow /> */}
      <CommonAppBarHeader
        navigation={navigation}
        showShadow
        title={'Update Job'}
        callback={() => {
          // if (navigation.canGoBack()) {
          //   navigation.goBack();
          // } else {
            navigation.reset({
              index: 0,
              routes: [{name: 'HomeTab', params: {screen: 'JobDetails', params: {jobId: jobId}}}],
            });
          // }
        }}
      />

      {isLoading ? (
        <LoadingScreen />
      ) : (
        <>
          {/* Create Job Form */}
          <ScrollView style={scrollContainer}>
            {!isCurrentUserInspector && (
              <Controller
                control={control}
                name="photos"
                render={({field: {onChange, value}}) => (
                  <PhotoSelection
                    error={errors.photos?.message}
                    photos={value}
                    onPhotoSelect={onChange}
                    isCurrentUserInspector
                  />
                )}
              />
            )}
            {isBusinessCustomer && (
              <Controller
                control={control}
                name="documents"
                render={({field: {onChange, value}}) => (
                  <FileUpload
                    label={'Work Order'}
                    message={translations?.fileUploadConstraint}
                    iconLabel={translations?.clickToUpload}
                    value={value}
                    onFileChange={onChange}
                    error={errors.documents?.message}
                  />
                )}
              />
            )}
            <FormFields control={control} errors={errors} triggerValidation={trigger} updateJob={true} />
          </ScrollView>
        </>
      )}

      {/* Next Button */}
      <View style={buttonContainer}>
        <Button
          mode="contained"
          style={nextButtonStyle}
          labelStyle={nextButtonLabel}
          onPress={handleSubmit(onSubmit)}
          loading={isLoading}
          compact={true}>
          {isCurrentUserInspector ? translations?.updateJobStatus : translations?.next}
        </Button>
      </View>
    </SafeAreaView>
  );
}
