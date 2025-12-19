import React, {useContext} from 'react';
import {SafeAreaView, ScrollView, Text, View} from 'react-native';
import {Button} from 'react-native-paper';

import {Controller, useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import moment from 'moment';

import useThemedStyles from '../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';
import {ThemeContext} from '../../shared/utils/theme/themeContext';

import PhotoSelection from './components/photoSelection';
import FormFields from './components/formFields';
import LogoHeader from '../../shared/commonComponents/logoHeader';

import useCreateJob from './hooks/useCreateJob';
import {useSelector} from 'react-redux';
import FileUpload from '../../shared/commonComponents/fileUpload';

const createValidationsSchema = (translations, isBusinessCustomer) => {
  const baseSchema = {
    photos: Yup.array().min(1, translations?.uploadAtLeastOnePhoto),
    jobTitle: Yup.string().required(translations?.jobTitleRequired),
    jobType: Yup.mixed()
      .required(translations?.jobTypeRequired)
      .test('is-valid-job-type', translations?.selectJobType, value => value?.id && value?.value),
    // jobDescription: Yup.string().required(translations?.jobDescriptionRequired),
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
    inspectionStartTime: Yup.date()
      .required(translations?.inspectionStartTimeRequired)
      .test('is-valid-time', translations?.invalidTime, value => value && moment(value, true).isValid()),
    inspectionEndTime: Yup.date()
      .required(translations?.inspectionEndTimeRequired)
      .test('is-valid-time', translations?.invalidTime, value => value && moment(value, true).isValid())
      .test('is-after-start', translations?.endTimeAfterStartTime, function (value) {
        const startTime = this.parent.inspectionStartTime;

        if (!value || !startTime) {
          return true;
        }

        const startHours = moment(startTime).hours();
        const startMinutes = moment(startTime).minutes();
        const endHours = moment(value).hours();
        const endMinutes = moment(value).minutes();

        if (endHours > startHours) {
          return true;
        } else if (endHours === startHours) {
          return endMinutes > startMinutes;
        }
        return false;
      }),
    inspectionCompletionTime: Yup.date()
      .required(`${translations?.inspectionCompletionDate} is required*`)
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
        value: Yup.string().required("Please select Installation Type") 
      }).required("Required Installation Type"),
    }).typeError(translations?.jobDescriptionMustBeObject || 'Please select a valid Installation Type'),
  };

  const businessCustomer = {
    // documents: Yup.array().min(1, 'Upload Document'),
    // workOrderNumber : Yup.string().required("Work order number is required")
  };

  if (isBusinessCustomer) {
    Object.assign(baseSchema, businessCustomer);
  }

  return Yup.object().shape(baseSchema);
};

export default function CreateJobScreen({navigation}) {
  const {isLoading, onSubmit} = useCreateJob({navigation});

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const userDetails = useSelector(state => state.users.userDetails);
  const isBusinessCustomer = userDetails?.profile?.customerType === 'Business';

  const {
    control,
    handleSubmit,
    trigger,
    formState: {errors},
  } = useForm({
    resolver: yupResolver(createValidationsSchema(translations, isBusinessCustomer)),
    mode: 'onChange',
    reValidateMode: 'onChange',
    defaultValues: {
      documents: [], // 📝 Initialize as empty array
      photos: [], // 📝 Initialize as empty array
    },
  });
  
  const componentStyles = useThemedStyles(createComponentStyles);
  const {container, buttonContainer, nextButtonLabel, nextButtonStyle, scrollContainer,error} = componentStyles || {};

  return (
    <SafeAreaView style={container}>
      <LogoHeader navigation={navigation} showShadow />

      {/* Create Job Form */}
      <ScrollView style={scrollContainer}>
        <Controller
          control={control}
          name="photos"
          render={({field: {onChange, value}}) => (
            <PhotoSelection error={errors.photos?.message} photos={value} onPhotoSelect={onChange} />
            // <PhotoSelection photos={value} onPhotoSelect={onChange} />
          )}
        />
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
        <FormFields control={control} errors={errors} triggerValidation={trigger} />
      </ScrollView>
      {/* Next Button */}
      <View style={buttonContainer}>
        <Button
          mode="contained"
          style={nextButtonStyle}
          labelStyle={nextButtonLabel}
          onPress={handleSubmit(onSubmit)}
          loading={isLoading}
          compact={true}
          >
          {translations?.next}
        </Button>
        {errors.photos && <Text style={error}>{errors.photos?.message}</Text>}
      </View>
    </SafeAreaView>
  );
}
