import * as yup from 'yup';
import React, {useContext, useEffect, useState} from 'react';
import {View, Text, TouchableOpacity, ScrollView, StatusBar, SafeAreaView} from 'react-native';
import {TextInput, HelperText, useTheme, RadioButton, Button} from 'react-native-paper';
import {useForm, Controller} from 'react-hook-form';
import {useToast} from 'react-native-toast-notifications';
import {yupResolver} from '@hookform/resolvers/yup';
import Logo from '../../../assets/images/Logo.png';
import {ThemeContext} from '../../../shared/utils/theme/themeContext';
import {useRegisterUserMutation} from '../../../shared/api/authServices';
import createCommonStyle from '../../../shared/commonStyles';
import AllGraphqlConstant from '../../../shared/graphQl/allGraphQlConstants';
import Header from '../../../shared/commonComponents/header';
import createStyles from './styles';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ShadowBox} from 'react-native-neomorph-shadows';

// // Import SVGs
import CompanyIcon from '../../../assets/SVG/CompanyIcon';
import AbnIcon from '../../../assets/SVG/AbnIcon';
import AddressIcon from '../../../assets/SVG/AddressIcon';
import EmailIcon from '../../../assets/SVG/EmailIcon';
import PhoneIcon from '../../../assets/SVG/PhoneIcon';
import PasswordIcon from '../../../assets/SVG/PasswordIcon';
import UserIcon from '../../../assets/SVG/UserIcon';
import CustomButton from '../../../shared/commonComponents/customButton';
import {
  useCreateCompanyCustomerMutation,
  useCreateIndividualCustomerMutation,
  useCreateInspectorMutation,
  useGetSecurityGroupMutation,
} from '../../../shared/api/simproServices';

import {ApolloError, useMutation} from '@apollo/client';
import {useSelector} from 'react-redux';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import MarkerIcon from '../../../assets/SVG/MarkerIcon';
import CustomRadioGroup from '../../../shared/commonComponents/radioButton';
import { safeFirst } from '../../../shared/utils/helper/safeArrayAccess';

//abn number : Australian Business Number (ABN) is a unique 11-digit identifier issued by the Australian Business Register (ABR) for businesses to interact with the government and other businesses

const SignUpForm = ({navigation, route}) => {
  const {params} = route;
  const [loading, setLoading] = useState(false);
  const [isCustomer, setIsCustomer] = useState(true);
  const [accountType, setAccountType] = useState('Individual');

  const addressLine1 = params?.data?.address?.loc?.line1 ?? '';
  const addressLine2 = params?.data?.address?.loc?.line2 ?? '';
  const longitude = params?.data?.address?.longitude;
  const latitude = params?.data?.address?.latitude;
  const fullAddress = [addressLine1, addressLine2].filter(Boolean).join(', ');

  const {currentTheme} = useContext(ThemeContext);

  const componentStyles = useThemedStyles(createStyles);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const commonStyles = createCommonStyle(currentTheme);
  const styles = componentStyles;
  const {logoSize, flexContainer} = commonStyles;
  const theme = useTheme();
  const {
    container,
    innerContainer,
    title,
    input,
    button,
    footerText,
    inputField,
    buttonText,
    registerText,
    toggleContainer,
    toggleButton,
    activeText,
    activeToggle,
    inactiveText,
    shadowContainer,
    shadowBoxStyle,
    errorText,
    marginLeft,
    radioButtonLabel,
    radioButtonContainer,
  } = styles;
  const [registerUser] = useRegisterUserMutation();
  const [createCompanyCustomer] = useCreateCompanyCustomerMutation();
  const [createIndividualCustomer] = useCreateIndividualCustomerMutation();
  const [createInspectorOnSimproMutation] = useCreateInspectorMutation();
  const [updateUserInDBMutation] = useMutation(AllGraphqlConstant.UPDATE_USER);
  const [getSecurityGroup] = useGetSecurityGroupMutation();

  // Validation Schema using Yup
  const businessSchema = yup.object().shape({
    companyName: yup.string().required(translations?.companyNameRequired),
    abn: yup
      .string()
      .required(translations?.abnRequired)
      .matches(/^\d{11}$/, translations?.abnValidate),
  });

  const individualSchema = yup.object().shape({
    address: yup.string().required(translations?.addressRequired),
    email: yup.string().email(translations?.enterValidEmail).required(translations?.emailRequired),
    firstName: yup.string().required('First Name is required'),
    lastName: yup.string().required('Last Name is required'),
    phoneNumber: yup
      .string()
      .required(translations?.numberRequired)
      .matches(/^\d{10}$/, translations?.numberValidate),
    password: yup.string().min(6, translations?.passwordValidate).required(translations?.passwordRequired),
  });

  const getSchema = type => {
    if (type === 'Business') {
      return individualSchema.concat(businessSchema);
    }
    return individualSchema;
  };

  const toast = useToast();

  const {
    control,
    handleSubmit,
    formState: {errors},
    getValues,
    reset,
  } = useForm({
    resolver: yupResolver(getSchema(accountType)),
  });

  const handleApiError = error => {
    setLoading(false);
    toast.show(
      safeFirst(error?.data?.errors)?.message ??
        error?.data?.message ??
        (error instanceof ApolloError ? error.message : 'An Error occurred'),
      {type: 'danger'},
    );
  };

  const saveUserData = async (response, simproId) => {
    await Promise.all([
      AsyncStorage.setItem('customerId', simproId?.toString()),
      AsyncStorage.setItem('userToken', response?.data?.token),
      AsyncStorage.setItem('userId', response?.data?.userId),
    ]);
  };

  const updateUserProfile = async ({userId, formData, simproId, role}) => {
    const {companyName, abn, address, firstName, lastName, phoneNumber} = formData;

    const queryVariable = {
      id: userId,
      updates: {
        roles: role,
        companyData_SET: {name: companyName, abn},
        profile: {
          [role === 'customer' ? 'customerId' : 'inspectorId']: simproId?.toString(),
          firstName,
          lastName,
          mobileNumber: phoneNumber,
          address: {
            address: address,
            ...(longitude &&
              latitude && {
                location: {
                  type: 'Point',
                  coordinates: [longitude, latitude],
                },
              }),
          },
          ...(role === 'customer' && {customerType: accountType?.toString()}),
          status: role === 'customer' ? 'active' : 'pending',
        },
      },
    };

    return await updateUserInDBMutation({variables: queryVariable});
  };

  const registerCustomer = async formData => {
    const {companyName, abn, address, email, password, phoneNumber, firstName, lastName} = formData;

    let simproPayload = {
      CustomerType: 'customer',
      Phone: String(phoneNumber),
      Address: {Address: address},
      Email: email,
    };
    const authPayload = {email, password};

    try {
      setLoading(true);
      let simproApiResponse;

      if (accountType === 'Individual') {
        Object.assign(simproPayload, {
          GivenName: firstName,
          FamilyName: lastName,
        });
        simproApiResponse = await createIndividualCustomer(simproPayload).unwrap();
      } else {
        Object.assign(simproPayload, {
          EIN: abn,
          CompanyName: companyName,
        });
        simproApiResponse = await createCompanyCustomer(simproPayload).unwrap();
      }
      if (simproApiResponse) {
        const response = await registerUser(authPayload).unwrap();
        if (response?.isSuccess) {
          const simproId = simproApiResponse?.ID;
          await saveUserData(response, simproId);
          await updateUserProfile({formData, simproId, role: 'customer', userId: response?.data?.userId});
          toast.show(response?.message, {type: 'success'});
          reset();
          navigation.navigate('Verification');
        }
      }
    } catch (error) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  const registerInspector = async formData => {
    const {address, email, firstName, lastName, phoneNumber, password} = formData;

    const simproPayload = {
      Name: `${firstName} ${lastName}`,
      Address: {Address: address},
      PrimaryContact: {Email: email, CellPhone: String(phoneNumber)},
      AccountSetup: {Username: email, Password: String(password)},
    };
    const payload = {email, password};

    try {
      setLoading(true);
      const securityGroups = await getSecurityGroup().unwrap();
      simproPayload.AccountSetup.SecurityGroup = safeFirst(securityGroups)?.ID;
      const simproResponse = await createInspectorOnSimproMutation(simproPayload).unwrap();

      if (simproResponse) {
        const response = await registerUser(payload).unwrap();
        if (response?.isSuccess) {
          const simproId = simproResponse?.ID;
          await saveUserData(response, simproId);
          await updateUserProfile({formData, simproId, role: 'inspector', userId: response?.data?.userId});
          toast.show(response.message, {type: 'success'});
          reset(profileInfo);
          navigation.navigate('Verification');
        }
      }
    } catch (error) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async formData => {
    if (isCustomer) {
      await registerCustomer(formData);
    } else {
      await registerInspector(formData);
    }
  };

  const RadioGroup = () => {
    return (
      <View>
        <CustomRadioGroup accountType={accountType} setAccountType={setAccountType} translations={translations} />
      </View>
    );
  };

  const fields = [
    {
      name: 'firstName',
      label: 'firstName',
      icon: <UserIcon />,
      error: errors.firstName,
      helperText: errors.firstName?.message,
      visible: true,
    },
    {
      name: 'lastName',
      label: 'lastName',
      icon: <UserIcon />,
      error: errors.lastName,
      helperText: errors.lastName?.message,
      visible: true,
    },
    {
      name: 'address',
      label: 'address',
      icon: <AddressIcon />,
      error: errors.address,
      helperText: errors.address?.message,
      visible: true,
      showButton: true,
    },
    {
      name: 'phoneNumber',
      label: 'phoneNumber',
      icon: <PhoneIcon />,
      error: errors.phoneNumber,
      helperText: errors.phoneNumber?.message,
      keyboardTypes: 'phone-pad',
      visible: true,
    },
    {
      name: 'email',
      label: 'email',
      icon: <EmailIcon />,
      error: errors.email,
      helperText: errors.email?.message,
      keyboardTypes: 'email-address',
      visible: true,
    },
    {
      name: 'password',
      label: 'newPassword',
      icon: <PasswordIcon />,
      error: errors.password,
      helperText: errors.password?.message,
      secureTextEntry: true,
      visible: true,
    },
    {
      name: 'companyName',
      label: 'companyName',
      icon: <CompanyIcon />,
      error: errors.companyName,
      helperText: errors.companyName?.message,
      visible: accountType === 'Business',
    },
    {
      name: 'abn',
      label: 'abnText',
      icon: <AbnIcon />,
      error: errors.abn,
      helperText: errors.abn?.message,
      visible: accountType === 'Business',
    },
  ];

  useEffect(() => {
    if (params?.profileInfo || params?.data?.address) {
      reset({...params.profileInfo, address: fullAddress});
    }
  }, [params?.profileInfo, params?.data?.address]);
  return (
    // <SafeAreaView style={flexContainer}>
    <View style={container}>
      <StatusBar barStyle={'dark-content'} backgroundColor={theme.colors.whiteColor} />
      <View>
        <View style={marginLeft}>
          <Header SvgImage={Logo} svgStyle={logoSize} />
        </View>
        <View style={shadowContainer}>
          {/* ShadowBox Section */}

          <ShadowBox inner useSvg style={shadowBoxStyle} />

          {/* Toggle Container Section */}
          <View style={toggleContainer}>
            <TouchableOpacity style={[toggleButton, !isCustomer && activeToggle]} onPress={() => setIsCustomer(false)}>
              <Text style={!isCustomer ? activeText : inactiveText}>{translations?.inspector}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[toggleButton, isCustomer && activeToggle]} onPress={() => setIsCustomer(true)}>
              <Text style={isCustomer ? activeText : inactiveText}>{translations?.customer}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <ScrollView
        contentContainerStyle={innerContainer}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="always">
        <View style={inputField}>
          <Text style={title}>{translations?.getStartedToday}</Text>

          {/* Radio Group Select Customer Type */}
          {isCustomer && RadioGroup()}

          {fields.map(
            ({name, label, icon, error, helperText, secureTextEntry, keyboardTypes, visible = true, showButton}) =>
              visible ? (
                <>
                  <Controller
                    key={name}
                    control={control}
                    name={name}
                    defaultValue=""
                    render={({field: {onChange, value}}) => (
                      <>
                        <TextInput
                          label={translations?.[label]}
                          mode="outlined"
                          left={<TextInput.Icon icon={() => icon} />}
                          value={value}
                          onChangeText={onChange}
                          error={!!error}
                          style={input}
                          secureTextEntry={secureTextEntry} // only add this if defined
                          keyboardType={keyboardTypes ?? 'default'}
                        />
                        {error && (
                          <HelperText type="error" style={errorText}>
                            {helperText}
                          </HelperText>
                        )}
                      </>
                    )}
                  />

                  {showButton && (
                    <Button
                      mode="outlined"
                      style={styles.buttonMain}
                      labelStyle={styles.buttonLabel}
                      onPress={() => navigation.navigate('EditAddressUserProfile', {profileInfo: getValues()})}
                      icon={() => (
                        <View>
                          <MarkerIcon color={theme.colors.secondary} />
                        </View>
                      )}
                      compact={true}>
                      {translations?.updateAddressUserProfile}
                    </Button>
                  )}
                </>
              ) : null,
          )}
        </View>
        <View>
          {/* Submit Button */}
          <CustomButton
            title={translations?.signUp}
            loading={loading}
            onPress={handleSubmit(onSubmit)}
            style={button}
            labelStyle={buttonText}
          />

          <TouchableOpacity
            onPress={() => {
              navigation.reset({
                index: 0,
                routes: [{name: 'Login'}],
              });
            }}>
            <Text style={registerText}>{translations?.logIn}</Text>
          </TouchableOpacity>

          {/* Footer Help Text */}
          <TouchableOpacity>
            <Text style={footerText}>{translations?.needHelp}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
    // </SafeAreaView>
  );
};

export default SignUpForm;
