import React, {useContext, useState} from 'react';
import {View} from 'react-native';
import {Button, HelperText, TextInput} from 'react-native-paper';

import {useMutation} from '@apollo/client';

import * as Yup from 'yup';
import {yupResolver} from '@hookform/resolvers/yup';
import {Controller, useForm} from 'react-hook-form';

import useThemedStyles from '../../../../shared/utils/theme/useThemedStyles';
import {ThemeContext} from '../../../../shared/utils/theme/themeContext';
import createComponentStyles from './styles';

import {fetchCoordinatesFromAddress, fetchLatLngFromAddressAction} from '../../../../shared/api/location';
import {useSelector} from 'react-redux';
import {reset} from '../../../../shared/utils/helper/navigationService';
import {safeFirst} from '../../../../shared/utils/helper/safeArrayAccess';

const createAddressValidationSchema = translations =>
  Yup.object().shape({
    address: Yup.string().required(translations?.addressRequired),
    city: Yup.string().required(translations?.cityRequired),
    state: Yup.string().required(translations?.stateRequired),
    postalCode: Yup.string().required(translations?.postalCodeRequired),
    country: Yup.string().required(translations?.countryRequired),
  });

const FORM_FIELDS = [
  {
    row: 1,
    fields: [{name: 'address', label: 'address', placeholder: 'enterYourAddress'}],
  },
  {
    row: 2,
    fields: [
      {name: 'city', label: 'city', placeholder: 'enterCityName'},
      {name: 'state', label: 'state', placeholder: 'enterStateName'},
    ],
  },
  {
    row: 3,
    fields: [
      {name: 'postalCode', label: 'postalCode', placeholder: 'enterPostCode'},
      {name: 'country', label: 'country', placeholder: 'enterCountryName'},
    ],
  },
];

export default function EnterAddressForm({id, mutation, refetchQueries, onSuccess,isLoader}) {
  const hasUserId = Boolean(id);

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const [isLoading, setLoading] = useState(false);

  // const updateJob = mutation ? useMutation(mutation, {refetchQueries}) : null;
  const [updateJob, {loading}] = mutation ? useMutation(mutation, {refetchQueries}) : [null, {loading: false}];

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm({
    resolver: yupResolver(createAddressValidationSchema(translations)),
    defaultValues: {
      address: '',
      city: '',
      state: '',
      postalCode: '',
      country: '',
    },
  });

  const componentStyles = useThemedStyles(createComponentStyles);
  const {inputContainer, inputRow, submitButton, submitButtonLabel, input, flex1, inputContentStyle} =
    componentStyles || {};

  const getAddressLoc = data => ({
    line1: data?.address ?? '',
  });

  const navigateToAuth = data => {
    const Address = {
      address: {
        loc: {
          city: data?.city,
          country: data?.country,
          line1: data?.address,
          state: data?.state,
        },
      },
    };
    reset({
      index: 0,
      routes: [{name: 'Signup', params: {data: Address}}],
    });
  };

  const authFlowSetAddress = data => {
    fetchCoordinatesFromAddress(data?.address)
      .then(resp => {
        const firstResult = safeFirst(resp?.data?.results);
        const location = firstResult?.geometry?.location;
        if (location) {
          const Address = {
            address: {
              latitude: location.lat,
              longitude: location.lng,
              loc: getAddressLoc(data),
            },
          };
          reset({
            index: 0,
            routes: [{name: 'Signup', params: {data: Address}}],
          });
          return;
        } else {
          // If API fails, at least set address string
          navigateToAuth(data);
        }
      })
      .catch(() => {
        navigateToAuth(data);
        setLoading(false);
      });
  };

  const onSubmit = async data => {
    try {
      setLoading(true)
      if (!hasUserId) {
        authFlowSetAddress(data);
      }
      const {address, city, state, postalCode, country} = data || {};

      const fullAddress = `${address}, ${city}, ${state}, ${postalCode}, ${country}`;
      const latlng = await fetchLatLngFromAddressAction(fullAddress);

      const variables = {
        id: id,
        updates: {
          profile_UPDATE: {
            address: {
              address,
              ...(latlng?.latitude &&
                latlng?.longitude && {
                  location: {
                    type: 'Point',
                    coordinates: [latlng?.longitude, latlng?.latitude],
                  },
                }),
              city,
              postalCode,
              country,
              state,
            },
          },
        },
      };

      const response = await updateJob({variables});

      if (response) {
        setLoading(false)
        onSuccess(response?.data);
      }
    } catch (error) {
      setLoading(false)
      throw error;
    }
  };

  const loader = [loading, isLoader, isLoading].some(Boolean);
  return (
    <>
      <View style={inputContainer}>
        {FORM_FIELDS?.map((row, rowIndex) => (
          <View key={`row-${rowIndex}`} style={inputRow}>
            {row?.fields?.map(({name, label, placeholder}) => (
              <View key={name} style={flex1}>
                <Controller
                  control={control}
                  name={name}
                  render={({field: {onChange, onBlur, value}}) => (
                    <TextInput
                      mode="outlined"
                      label={translations?.[label]}
                      placeholder={translations?.[placeholder]}
                      style={input}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      contentStyle={inputContentStyle}
                      value={value}
                      error={!!errors[name]}
                    />
                  )}
                />
                {errors[name] && (
                  <HelperText type="error" visible={!!errors[name]}>
                    {errors?.[name]?.message}
                  </HelperText>
                )}
              </View>
            ))}
          </View>
        ))}
      </View>

      <View>
        <Button
          mode="contained"
          style={submitButton}
          labelStyle={submitButtonLabel}
          onPress={handleSubmit(onSubmit)}
          loading={loader}
          compact={true}>
          {translations?.submit}
        </Button>
      </View>
    </>
  );
}
