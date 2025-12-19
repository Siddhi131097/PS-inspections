import React, {useCallback, useContext, useEffect, useRef, useState} from 'react';
import {Dimensions, Platform, SafeAreaView, StatusBar, View} from 'react-native';
import {IconButton, useTheme} from 'react-native-paper';

import {useFocusEffect} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {useToast} from 'react-native-toast-notifications';

import useThemedStyles from '../../shared/utils/theme/useThemedStyles';

import MapComponent from '../create-job-step-2/components/mapComponent';
import CustomBottomSheetModal from '../../shared/commonComponents/customBottomSheetModal';
import LocationChangeBottomSheet from '../create-job-step-2/components/locationChangeBottomSheet';
import EnterAddressBottomSheet from '../create-job-step-2/components/enterAddressBottomSheet';

import AllGraphqlConstant from '../../shared/graphQl/allGraphQlConstants';
import {setUserDetails} from '../../shared/store/userSlice';

import createComponentStyles from './styles';
import {fetchCoordinatesFromAddress} from '../../shared/api/location';
import {safeFirst, safeGet } from '../../shared/utils/helper/safeArrayAccess';
import LoadingScreen from '../../shared/commonComponents/loadingScreen';
import {useQuery} from '@apollo/client';
// Add Simpro API imports
import {
  useUpdateCompanyCustomerMutation,
  useUpdateContractorMutation,
  useUpdateIndividualCustomerMutation,
  useUpdateInspectorMutation,
} from '../../shared/api/simproServices';

const {height: SCREEN_HEIGHT} = Dimensions.get('window');

const SNAP_POINTS = [Math.min(SCREEN_HEIGHT * 0.25, 200), Math.min(SCREEN_HEIGHT * 0.85, 540)];

export default function EditAddressUserProfile({navigation, route}) {
  const {params} = route || {};
  const {userId} = params || {};

  const hasUserId = Boolean(userId);
  const mutationToUse = hasUserId ? AllGraphqlConstant.UPDATE_USER : null;

  const toast = useToast();
  const theme = useTheme();
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const dispatch = useDispatch();
  const userDetails = useSelector(state => state?.users?.userDetails);

  // Add Simpro-related variables
  const isContractor = userDetails?.profile?.externalRole === 'contractor';
  const isCurrentUserInspector = userDetails?.roles === 'inspector';
  const simproInspectorId = userDetails?.profile?.externalInspectorId;
  const isBusinessCustomer = userDetails?.profile?.customerType === 'Business';

  const addressString = userDetails?.profile?.address?.address;
  const coordinates = userDetails?.profile?.address?.location?.coordinates;
  const addressSplit = addressString?.split(',');

  // Add Simpro mutations
  const [updateCompanyCustomer] = useUpdateCompanyCustomerMutation();
  const [updateIndividualCustomer] = useUpdateIndividualCustomerMutation();
  const [updateInspectorInSimproMutation] = useUpdateInspectorMutation();
  const [updateContractorInSimproMutation] = useUpdateContractorMutation();

  // NEW: State for the initial address to be used in MapComponent
  const [initialAddress, setInitialAddress] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    // Check if coordinates exist
    const hasCoordinates =
      Array.isArray(coordinates) &&
      coordinates.length === 2 &&
      coordinates[0] !== null &&
      coordinates[1] !== null &&
      typeof coordinates[0] === 'number' &&
      typeof coordinates[1] === 'number';

    // Helper for splitting address
    const getAddressLoc = () => ({
      line1: safeFirst(addressSplit)?.trim() ?? '',
      line2: addressSplit?.slice(1)?.join(',')?.trim() ?? '',
    });

    if (hasCoordinates && addressString) {
      setInitialAddress({
        latitude: safeGet(coordinates, 1),
        longitude: safeGet(coordinates, 0),
        loc: getAddressLoc(),
      });
      setLoading(false);
    } else if (!hasCoordinates && addressString) {
      // If address exists but no coordinates, fetch them
      fetchCoordinatesFromAddress(addressString)
        .then(resp => {
          const firstResult = safeFirst(resp?.data?.results);
          const location = firstResult?.geometry?.location;
          if (location) {
            setInitialAddress({
              latitude: location.lat,
              longitude: location.lng,
              loc: getAddressLoc(),
            });
            setLoading(false);
          } else {
            // If API fails, at least set address string
            setInitialAddress({address: addressString});
            setLoading(false);
          }
        })
        .catch(() => {
          setInitialAddress({address: addressString});
          setLoading(false);
        });
    } else {
      // Neither coordinates nor address
      setInitialAddress({});
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addressString, coordinates]);

  // BottomSheet logic (unchanged)
  const [sheetIndex, setSheetIndex] = useState(0);
  const mainBottomSheetRef = useRef(null);
  const changeLocationBottomSheetRef = useRef(null);
  const componentStyles = useThemedStyles(createComponentStyles);
  const {container, backButton} = componentStyles || {};

  const handleSheetChange = useCallback(index => {
    mainBottomSheetRef.current?.snapToIndex(index);
    setSheetIndex(index);
  }, []);

  const handleLocationChangeBottomSheetClose = useCallback(() => {
    mainBottomSheetRef.current?.present();
  }, []);

  const handleCloseLocationBottomSheet = useCallback(() => {
    changeLocationBottomSheetRef.current?.dismiss();
    mainBottomSheetRef.current?.present();
  }, []);

  const handleChangeLocationPress = useCallback(() => {
    mainBottomSheetRef.current?.dismiss();
    changeLocationBottomSheetRef.current?.present();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const ref = mainBottomSheetRef.current;
      ref?.present();
      return () => {
        ref?.dismiss();
      };
    }, []),
  );

  return (
    <SafeAreaView style={container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.whiteColor} />
      <IconButton
        style={[backButton, Platform.OS === 'ios' ? componentStyles.iosSpacing : componentStyles.androidSpacing]}
        icon="arrow-left"
        iconColor={theme?.colors?.whiteColor}
        containerColor="transparent"
        onPress={() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
          } else {
            if (isCurrentUserInspector) {
              navigation.reset({
                index: 0,
                routes: [{name: 'ProfileTab', params: {screen: 'EditProfile', params: {userId}}}],
              });
            } else {
              navigation.reset({
                index: 0,
                routes: [{name: 'EditProfile', params: {userId}}],
              });
            }
          }
        }}
      />
      {/* Map Component with proper initialAddress */}

      {loading ? (
        <View style={componentStyles.flexBox}>
          <LoadingScreen />
        </View>
      ) : (
        <MapComponent
          initialAddress={
            typeof initialAddress.latitude === 'number' && typeof initialAddress.longitude === 'number'
              ? initialAddress
              : undefined // or {} if your MapComponent expects that
          }
        />
      )}

      {/* Enter Address BottomSheet */}
      <CustomBottomSheetModal
        ref={mainBottomSheetRef}
        showBackDrop={false}
        enablePanDownToClose={false}
        enableDynamicSizing={false}
        snapPoints={SNAP_POINTS}
        onChange={currentIndex => {
          handleSheetChange(currentIndex);
        }}
        applyPaddingBottom={false}
        withBottomSheetView={true}>
        <EnterAddressBottomSheet
          sheetIndex={sheetIndex}
          handleSheetChange={handleSheetChange}
          id={userId}
          mutation={mutationToUse}
          isLoader={loading}
          getVariables={({address}) => {
            if (!hasUserId) return {};
            return {
              id: userId,
              updates: {
                profile_UPDATE: {
                  address: {
                    address: `${address?.loc?.line1}, ${address?.loc?.line2}`,
                    ...(address?.longitude &&
                      address?.latitude && {
                        location: {
                          type: 'Point',
                          coordinates: [address?.longitude, address?.latitude],
                        },
                      }),
                  },
                },
              },
            };
          }}
          refetchQueries={
            hasUserId
              ? [
                  {
                    query: AllGraphqlConstant.GET_USER_PROFILE,
                    variables: {id: userId},
                  },
                ]
              : []
          }
          onSuccess={async response => {
            if (hasUserId) {
              try {
                setLoading(true);
                const addressValue = `${response?.updateusers?.users?.profile?.address?.address}`;

                const simproApiInspectorPayload = {
                  Address: {
                    Address: addressValue,
                  },
                };

                let simproAPiPayload = {
                  customerID: userDetails?.profile?.externalCustomerId,
                  body: {
                    Address: {
                      Address: addressValue,
                    },
                  },
                };

                // Update Simpro for inspectors
                if (isCurrentUserInspector) {
                  if (isContractor) {
                    await updateContractorInSimproMutation({
                      contractorID: simproInspectorId,
                      requestBody: simproApiInspectorPayload,
                    });
                  } else {
                    await updateInspectorInSimproMutation({
                      inspectorId: simproInspectorId,
                      requestBody: simproApiInspectorPayload,
                    }).unwrap();
                  }
                }

                // Update Simpro for customers
                if (!isNaN(parseInt(userDetails?.profile?.externalCustomerId))) {
                  if (isBusinessCustomer) {
                    simproAPiPayload.body.CompanyName = userDetails?.company?.name;
                    await updateCompanyCustomer(simproAPiPayload).unwrap();
                  } else {
                    simproAPiPayload.body.GivenName = userDetails?.profile?.firstName;
                    simproAPiPayload.body.FamilyName = userDetails?.profile?.lastName;
                    await updateIndividualCustomer(simproAPiPayload).unwrap();
                  }
                }

                // Continue with existing functionality
                toast.show(translations?.profileUpdated, {type: 'success'});
                navigation.reset({
                  index: 0,
                  routes: [{name: 'EditProfile', params: {userId}}],
                });
                setLoading(false);
              } catch (error) {
                // Still show success for profile update even if Simpro fails
                toast.show(translations?.profileUpdated, {type: 'success'});
                navigation.reset({
                  index: 0,
                  routes: [{name: 'EditProfile', params: {userId}}],
                });
                setLoading(false);
              }
            } else {
              toast.show('Address selected', {type: 'success'});
              navigation.reset({
                index: 0,
                routes: [{name: 'Signup', params: {data: response, profileInfo: params?.profileInfo}}],
              });
              setLoading(false);
            }
          }}
          handleChangeLocationPress={handleChangeLocationPress}
        />
      </CustomBottomSheetModal>

      {/* Location Selection Bottom Sheet */}
      <CustomBottomSheetModal
        ref={changeLocationBottomSheetRef}
        showBackDrop={true}
        applyHorizontalPadding={false}
        enableDynamicSizing={false}
        applyPaddingBottom={false}
        onDismiss={handleLocationChangeBottomSheetClose}>
        <LocationChangeBottomSheet onClose={handleCloseLocationBottomSheet} />
      </CustomBottomSheetModal>
    </SafeAreaView>
  );
}
