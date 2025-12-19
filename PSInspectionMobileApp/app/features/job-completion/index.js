import React, {useEffect, useMemo} from 'react';
import {View, Text, ScrollView, SafeAreaView} from 'react-native';
import {TextInput, Button, useTheme} from 'react-native-paper';
import {useForm, Controller} from 'react-hook-form';
import * as Yup from 'yup';
import {yupResolver} from '@hookform/resolvers/yup';
import {useQuery} from '@apollo/client';
import DropDownMenu from '../../shared/commonComponents/dropDownMenu';
import CustomDatePicker from '../../shared/commonComponents/customDatePicker';
import CommonAppBarHeader from '../../shared/commonComponents/commonAppBarHeader';
import FileUpload from '../../shared/commonComponents/fileUpload';
import useThemedStyles from '../../shared/utils/theme/useThemedStyles';
import createStyles from './style';
import {useDispatch, useSelector} from 'react-redux';
import {setForm, updateFormField} from '../../shared/store/slices/jobCompletionChecklistSlice';
import AllGraphqlConstant from '../../shared/graphQl/allGraphQlConstants';
import {CABLE_SIZE_LIST, CB_SIZE, INVERTER_NUMBER_PHASES} from '../../shared/constant';
import CustomRadioGroup from './component/CustomRadioGroup';

const BASE_CONFIGS = {
  solar: [
    {type: 'dropdown', name: 'acCableSize', options: CABLE_SIZE_LIST},
    {type: 'dropdown', name: 'inverterPhases', options: INVERTER_NUMBER_PHASES},
    {type: 'dropdown', name: 'mainSwitchInverterCBSize', options: CB_SIZE},
    {type: 'radio', name: 'earthContinuityCheck'},
    {type: 'radio', name: 'hasDefects'},
    {type: 'text', name: 'defectDescription', conditional: {field: 'hasDefects', value: 'yes'}},
    {type: 'radio', name: 'certificateOfElectricalSafetySigned'},
    {type: 'file', name: 'certificateFile', conditional: {field: 'certificateOfElectricalSafetySigned', value: 'yes'}},
  ],
  nonSolar: [
    {type: 'radio', name: 'isBatteryEarthed'},
    {type: 'radio', name: 'batteryEarthSizeExceeds6mm'},
    {type: 'radio', name: 'inverterBackfeedCheck'},
    {type: 'radio', name: 'certificateOfElectricalSafetySigned'},
    {type: 'file', name: 'certificateFile', conditional: {field: 'certificateOfElectricalSafetySigned', value: 'yes'}},
  ],
};

export default function JobCompletionForm({navigation, route}) {
  const {params} = route;
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const dispatch = useDispatch();
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const jobId = params.jobData?._id;
  const types = params.allInstallationType;

  const parentTypeName = useMemo(() => {
    // const child = types.find(t => t._id === );
    const parent = types.find(t => t._id === params.jobData.installationTypeId);
    return parent?.name;
  }, [types, params.jobData.installationTypeId]);

  const isSolar = parentTypeName === 'Solar Installation';
  const selectedConfig = BASE_CONFIGS[isSolar ? 'solar' : 'nonSolar'];

  const savedForm = useSelector(state => state?.jobCompletionChecklist?.[jobId] || {});

  const {data: simproData} = useQuery(AllGraphqlConstant.GET_SIMPRO_CUSTOM_FIELDS);
  const simproFields = simproData?.allsimproCustomFieldss?.simproCustomFieldss || [];

  const simproMap = useMemo(() => {
    return simproFields.reduce((acc, field) => {
      acc[field.fieldKey] = field;
      return acc;
    }, {});
  }, [simproFields]);

  const enrichedFields = useMemo(() => {
    return selectedConfig
      .map(field => ({
        ...field,
        ...simproMap[field.name],
      }))
      .filter(f => f.name);
  }, [selectedConfig, simproMap]);

  const defaultValues = useMemo(() => {
    const result = {};

    // ✅ Map answer values by fieldKey
    const answerMap = {};
    if (Array.isArray(savedForm.answers)) {
      savedForm.answers.forEach(ans => {
        if (ans.fieldKey) {
          answerMap[ans.fieldKey] = ans.value;
        }
      });
    }

    // ✅ Apply answers into field names
    enrichedFields.forEach(f => {
      // Special case: if it's 'certificateFile', take it from top-level savedForm
      if (f.name === 'certificateFile') {
        result[f.name] = savedForm?.certificateFile ?? [];
      } else {
        result[f.name] = answerMap[f.fieldKey] ?? (f.type === 'file' ? [] : '');
      }
    });

    // ✅ Set completion date
    result.completionDate = savedForm.completionDate ? new Date(savedForm.completionDate) : new Date();

    // ✅ Optional: set installation type for reference
    result.installationType = parentTypeName;

    return result;
  }, [enrichedFields, savedForm, parentTypeName]);

  const validationSchema = useMemo(() => {
    const shape = {
      completionDate: Yup.date().typeError('Invalid').required('Completion date is required'),
    };

    enrichedFields.forEach(f => {
      const label = f.label || f.name;

      // CONDITIONAL FIELD
      if (f.conditional) {
        if (f.type === 'file') {
          shape[f.name] = Yup.array().when(f.conditional.field, {
            is: f.conditional.value,
            then: s => s.min(1, `${label} is required`),
            otherwise: s => s.notRequired(),
          });
        } else {
          shape[f.name] = Yup.string().when(f.conditional.field, {
            is: f.conditional.value,
            then: s => s.required(`${label} is required`),
            otherwise: s => s.notRequired(),
          });
        }
      }

      // NON-CONDITIONAL FIELD
      else {
        if (f.type === 'file') {
          shape[f.name] = Yup.array().notRequired();
        } else {
          shape[f.name] = Yup.string().required(`${label} is required`);
        }
      }
    });

    return Yup.object().shape(shape);
  }, [enrichedFields]);

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: {errors},
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues,
  });

  const watched = watch();

  const isDataReady = enrichedFields.length > 0;

  useEffect(() => {
    if (isDataReady) {
      reset(defaultValues);
    }
  }, [isDataReady, reset]);

  const onSubmit = data => {
    const certSigned = data.certificateOfElectricalSafetySigned;
    const hasDefects = data.hasDefects;

    // Build filtered answers array
    const answers = enrichedFields
      .filter(f => {
        const value = data[f.name];

        // 💡 Exclude file upload if certificate not signed
        if (f.name === 'certificateFile' && certSigned !== 'yes') return false;

        // 💡 Exclude defect description if no defect
        if (f.name === 'defectDescription' && hasDefects !== 'yes') return false;

        // 💡 Skip empty values
        if (value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0))
          return false;

        // 💡 Also skip if it’s certificateFile since we’re handling it separately
        if (f.name === 'certificateFile') return false;

        return true;
      })
      .map(f => ({
        _id: f._id,
        fieldKey: f.fieldKey,
        simproFieldId: f.simproFieldId,
        value: data[f.name],
      }));

    // Final payload with conditional top-level certificate file
    const payload = {
      jobId,
      installationType: parentTypeName ?? "Solar Installation",
      installationFieldId: simproMap['installationType']?.simproFieldId,
      completionDate: data.completionDate?.toISOString?.() || '',
      answers,
    };

    // ✅ Only include certificateFile if certificate was signed
    if (certSigned === 'yes' && data.certificateFile?.length > 0) {
      payload.certificateFile = data.certificateFile;
    }

    dispatch(setForm({jobId, data: payload}));
    navigation.navigate('PhotoUpload', {jobId, jobData: params.jobData});
  };

  const syncField = (field, value) => dispatch(updateFormField({jobId, field, value}));

  return (
    <SafeAreaView style={styles.flex1}>
      <CommonAppBarHeader navigation={navigation} showShadow title="Job Completion Details" />
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.labelSmall}>{translations?.textJobTitle}</Text>
          <Text style={styles.jobTitle}>{params.jobData?.name}</Text>
          <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
            <View>
              <Text style={styles.labelSmall}>{translations?.jobId}</Text>
              <Text style={styles.jobId}>{params.jobData?.customJobId}</Text>
            </View>
            <View>
              <Text style={styles.labelSmall}>{translations?.workType}</Text>
              <Text style={styles.jobTitle}>{parentTypeName ?? "Solar Installation"}</Text>
            </View>
          </View>

          <Controller
            name="completionDate"
            control={control}
            render={({field: {value, onChange}}) => (
              <>
                <CustomDatePicker
                  mode="date"
                  value={value}
                  onChange={val => {
                    const iso = val?.toISOString?.() || val;
                    syncField('completionDate', iso);
                    onChange(val);
                  }}
                  error={errors?.completionDate}
                />
                {errors?.completionDate && (
                  <Text style={[styles.error, {marginTop: 3}]}>{translations?.completionDateInfo}</Text>
                )}
              </>
            )}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionSubtitle}>{translations?.technicalSpecification}</Text>
          {enrichedFields.map(f => {
            if (f.conditional && watched?.[f.conditional.field]?.toLowerCase?.() !== f.conditional.value) {
              return null;
            }

            return (
              <Controller
                key={f.name}
                name={f.name}
                control={control}
                render={({field: {value, onChange}}) => {
                  const handleChange = val => {
                    syncField(f.name, val);
                    onChange(val);
                  };

                  switch (f.type) {
                    case 'radio':
                      return (
                        <View>
                          {/* <Text>{f.label}</Text> */}
                          {/* <RadioButton.Group onValueChange={handleChange} value={value}>
                            <View style={styles.radioGroup}>
                              <RadioButton.Item label="Yes" value="yes" />
                              <RadioButton.Item label="No" value="no" />
                            </View>
                          </RadioButton.Group> */}
                          <CustomRadioGroup value={value} onChange={handleChange} label={`${f.label}*`} />
                          {errors[f.name] && <Text style={styles.error}>{errors[f.name]?.message}</Text>}
                        </View>
                      );
                    case 'text':
                      return (
                        <TextInput
                          mode="outlined"
                          label={`${f.label}*`}
                          value={value}
                          onChangeText={handleChange}
                          multiline
                          numberOfLines={3}
                          style={{backgroundColor: theme.colors.whiteColor}}
                          error={!!errors[f.name]}
                        />
                      );
                    case 'dropdown':
                      return (
                        <DropDownMenu
                          value={value}
                          onChange={handleChange}
                          options={f.options}
                          placeholder={`${f.placeholder || f.label}*`}
                          error={errors?.[f.name]}
                        />
                      );
                    case 'file':
                      return (
                        <>
                          <FileUpload
                            label={'Certificate of Electrical Safety*'}
                            iconLabel="Click to upload"
                            value={value}
                            onFileChange={val => {
                              syncField(f.name, val);
                              onChange(val);
                            }}
                            error={!!errors?.[f.name]}
                          />
                          {errors?.[f.name]?.message && <Text style={styles.error}>{errors[f.name].message}</Text>}
                        </>
                      );
                    default:
                      return null;
                  }
                }}
              />
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          mode="outlined"
          compact
          onPress={handleSubmit(onSubmit)}
          style={styles.nextButton}
          labelStyle={styles.nextButtonLabel}>
          {translations?.next}
        </Button>
      </View>
    </SafeAreaView>
  );
}
