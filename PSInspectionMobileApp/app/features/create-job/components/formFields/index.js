import React, {useContext, useMemo} from 'react';
import {View} from 'react-native';

import {useQuery} from '@apollo/client';
import {Controller} from 'react-hook-form';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import createComponentStyles from './styles';
import {ThemeContext} from '../../../../shared/utils/theme/themeContext';

import ControlledTextInput from '../controlledTextInput';
import ControlledDatePicker from '../controlledDatePicker';
import ControlledTimePicker from '../controlledTimePicker';
import DropDownMenu from '../../../../shared/commonComponents/dropDownMenu';

import AllGraphqlConstant from '../../../../shared/graphQl/allGraphQlConstants';
import {useSelector} from 'react-redux';
import DropdownComponent from '../../../../shared/commonComponents/dropdownComponent';

const FIELDS_CONFIG = [
  {id: 1, type: 'text', name: 'jobTitle', label: 'jobTitle', componentType: 'textInput'},
  // {id: 2, type: 'text', name: 'jobType', label: 'jobType', componentType: 'dropdown'},
  {id: 3, type: 'text', name: 'jobStage', label: 'jobStage', componentType: 'dropdown'},
  // {id: 4, type: 'text', name: 'jobStatus', label: 'jobStatus', componentType: 'dropdown'},
  {
    id: 5,
    type: 'text',
    name: 'jobDescription',
    label: 'jobDescription',
    componentType: 'descriptionDropdown',
  },
  {
    id: 6,
    type: 'date',
    name: 'inspectionDate',
    label: 'inspectionDate',
    componentType: 'dateInput',
    mode: 'date',
    dependencies: ['inspectionStartTime', 'inspectionEndTime'],
  },
  // {
  //   id: 7,
  //   type: 'time',
  //   name: 'inspectionStartTime',
  //   label: 'inspectionStartTime',
  //   componentType: 'timeInput',
  //   mode: 'time',
  //   dependencies: ['inspectionDate', 'inspectionEndTime'],
  // },
  // {
  //   id: 8,
  //   type: 'time',
  //   name: 'inspectionEndTime',
  //   label: 'inspectionEndTime',
  //   componentType: 'timeInput',
  //   mode: 'time',
  //   dependencies: ['inspectionDate', 'inspectionStartTime'],
  // },
  {
    id: 9,
    type: 'date',
    name: 'inspectionCompletionTime',
    label: 'inspectionCompletionDate',
    componentType: 'dateInput',
    mode: 'date',
    dependencies: ['inspectionDate'],
  },
  {
    id: 10,
    type: 'text',
    name: 'additionalNotes',
    label: 'optionalAdditionalNotes',
    componentType: 'textInput',
    multiline: true,
    numberOfLines: 4,
  },
  {
    id: 11,
    type: 'number',
    name: 'workOrderNumber',
    label: 'wordOrderNumber',
    componentType: 'textInput',
    numberOfLines: 4,
  },
];

const INSPECTOR_FIELDS = [{id: 1, type: 'text', name: 'jobStage', label: 'jobStage', componentType: 'dropdown'}];

function renderField(config) {
  const {
    componentType,
    control,
    errors,
    inputStyle,
    name,
    triggerValidation,
    dependencies,
    translations,
    allDescriptionData,
    reset,
    ...rest
  } = config || {};

  if (componentType === 'textInput') {
    const composeProps = {
      label: translations?.[rest?.label],
      multiline: rest?.multiline ?? false,
      ...(rest?.multiline ? {numberOfLines: rest?.numberOfLines} : {}),
    };

    return (
      <ControlledTextInput
        key={rest?.id}
        control={control}
        style={inputStyle}
        name={name}
        error={errors?.[name]}
        {...composeProps}
      />
    );
  } else if (componentType === 'dateInput') {
    return (
      <ControlledDatePicker
        key={rest?.id}
        control={control}
        name={name}
        error={errors?.[name]}
        label={translations?.[rest?.label]}
        mode={rest?.mode ?? 'date'}
        trigger={triggerValidation}
        dependencies={dependencies}
        maximumDate={new Date(new Date().setMonth(new Date().getMonth() + 3))}
      />
    );
  } else if (componentType === 'timeInput') {
    return (
      <ControlledTimePicker
        key={rest?.id}
        control={control}
        name={name}
        error={errors?.[name]}
        label={translations?.[rest?.label]}
        mode={rest?.mode ?? 'time'}
        trigger={triggerValidation}
        dependencies={dependencies}
      />
    );
  } else if (componentType === 'dropdown') {
    return (
      <Controller
        key={rest?.id}
        control={control}
        name={name}
        render={({field: {onChange, value}}) => (
          <DropDownMenu
            options={rest?.label === 'jobType' ? rest?.jobTypeOptions : rest?.label === "jobStatus" ? rest?.jobStatusOptions : rest?.jobStageOptions}
            value={value}
            onChange={val => {
              onChange(val);
            }}
            placeholder={translations?.[rest?.label]}
            error={errors?.[name]}
          />
        )}
      />
    );
  } else if (componentType === 'descriptionDropdown') {
    return (
      <Controller
        key={rest?.id}
        control={control}
        name={name}
        render={({field: {onChange, value}}) => (
          <DropdownComponent
            data={allDescriptionData}
            value={value}
            onChange={val => {
              onChange(val);
            }}
            error={errors?.[name]}
          />
        )}
      />
    );
  } else {
    return null;
  }
}

export default function FormFields({control, errors, triggerValidation, updateJob = false}) {
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const userDetails = useSelector(state => state.users.userDetails);

  const isCurrentUserInspector = userDetails?.roles === 'inspector';
  const isCurrentUserCustomer = userDetails?.roles === 'customer';
  const isBusinessCustomer = userDetails?.profile?.customerType === 'Business';

  // const {data: alljobTypes} = useQuery(AllGraphqlConstant.GET_ALL_JOB_TYPES_QUERY);
  const {data: allDescriptionData} = useQuery(AllGraphqlConstant.GET_DESCRIPTION_TYPES);

  const { data } = useQuery(AllGraphqlConstant.ALL_EXTERNAL_LOOKUPS, {
    variables: { typeIn: ['statusCode'] },
  });

  const jobStatus = data?.allexternalLookupss?.externalLookupss;

  const jobStatusOptions = jobStatus?.map(item => ({
    id: item.externalFieldId,
    value: item.name,
  }));

  // const jobTypeOptions = useMemo(() => {
  //   return alljobTypes?.alljobTypes?.jobTypes?.map(jobType => ({id: jobType?._id, value: jobType?.typeName})) || [];
  // }, [alljobTypes?.alljobTypes?.jobTypes]);
  const jobTypeOptions = [
    {
      id: 2,
      value: 'Service',
    },
  ];

  const jobStageOptions = [
    {id: 1, value: 'Pending'},
    {id: 2, value: 'Progress'},
    {id: 3, value: 'Complete'},
    {id: 4, value: 'Archived'},
  ];

  const componentStyles = useThemedStyles(createComponentStyles);
  const {container, inputStyle, multilineInputStyle} = componentStyles || {};

  const fieldsConfigWithControl = useMemo(() => {
    if (isCurrentUserInspector) {
      return INSPECTOR_FIELDS.map(field => {
        return {
          control,
          errors,
          inputStyle,
          triggerValidation,
          jobTypeOptions,
          jobStageOptions,
          translations,
          allDescriptionData,
          jobStatusOptions,
          ...field,
        };
      });
    } else {
      return FIELDS_CONFIG.map(field => {
        if (field.name === 'jobStage' && isCurrentUserCustomer && !updateJob) {
          return;
        }
        if (field.name === 'workOrderNumber' && !isBusinessCustomer) {
          return;
        }
        return {
          control,
          errors,
          inputStyle,
          triggerValidation,
          jobTypeOptions,
          jobStageOptions,
          translations,
          allDescriptionData,
          jobStatusOptions,
          ...field,
        };
      });
    }
  }, [
    control,
    errors,
    inputStyle,
    triggerValidation,
    jobTypeOptions,
    jobStageOptions,
    jobStatusOptions,
    translations,
    allDescriptionData,
  ]);

  return <View style={container}>{fieldsConfigWithControl.map(renderField)}</View>;
}
