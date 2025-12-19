import React, {useCallback, useContext, useRef, useState} from 'react';
import {Dimensions, Platform, SafeAreaView, StatusBar} from 'react-native';
import {IconButton, useTheme} from 'react-native-paper';

import {useFocusEffect} from '@react-navigation/native';
import {useToast} from 'react-native-toast-notifications';
import {useMutation, useQuery} from '@apollo/client';
import {useCreateSimproSiteMutation, useUpdateSimproSiteMutation} from '../../shared/api/simproServices';
import {useDispatch, useSelector} from 'react-redux';

import useThemedStyles from '../../shared/utils/theme/useThemedStyles';
import {ThemeContext} from '../../shared/utils/theme/themeContext';
import createComponentStyles from './styles';

import CustomBottomSheetModal from '../../shared/commonComponents/customBottomSheetModal';
import LocationChangeBottomSheet from './components/locationChangeBottomSheet';
import EnterAddressBottomSheet from './components/enterAddressBottomSheet';
import LoadingScreen from '../../shared/commonComponents/loadingScreen';

import AllGraphqlConstant from '../../shared/graphQl/allGraphQlConstants';
import {safeFirst, safeGet, safeSplitFirst} from '../../shared/utils/helper/safeArrayAccess';
import {setIsLoading} from '../../shared/store/slices/locationSlice';
import MapComponent from './components/mapComponent';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const SNAP_POINTS = [Math.min(SCREEN_HEIGHT * 0.25, 200), Math.min(SCREEN_HEIGHT * 0.85, 540)];

export default function CreateJobStep2({navigation, route}) {
  const {jobId, siteName, userId, siteId, isUpdate = false, isAccountScreen} = route?.params || {};

  const styles = useThemedStyles(createComponentStyles);
  const toast = useToast();
  const theme = useTheme();
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const address = useSelector(state => state.location.address);
  const userDetails = useSelector(state => state.users.userDetails);

  const mainBottomSheetRef = useRef(null);
  const changeLocationBottomSheetRef = useRef(null);

  const [sheetIndex, setSheetIndex] = useState(0);
  const dispatch = useDispatch();

  const {data: siteData, loading: getSiteData} = useQuery(AllGraphqlConstant.GET_SITE_BY_ID, {
    variables: {id: siteId},
    skip: !siteId,
  });

  const {
    loading,
    data: allSiteData,
    refetch,
  } = useQuery(AllGraphqlConstant.GET_SITES_LIST, {
    variables: {userId, statusNin: 'deleted'},
    skip: !userId,
    fetchPolicy: 'network-only',
  });

  const [updateJob] = useMutation(AllGraphqlConstant.UPDATE_JOB_MUTATION);
  const [updateSite] = useMutation(AllGraphqlConstant.UPDATE_SITE);
  const [simproCreateSite] = useCreateSimproSiteMutation();
  const [simproUpdateSite] = useUpdateSimproSiteMutation();

  const mutationDocument = isUpdate ? AllGraphqlConstant.UPDATE_SITE : AllGraphqlConstant.CREATE_SITE;

  const siteAddress = siteData?.getsites?.sites?.address;
  const externalSiteId = siteData?.getsites?.sites?.externalSiteId;
  const {location, address: fullAddress} = siteAddress || {};
  const latitude = safeGet(location?.coordinates, 1);
  const longitude = safeGet(location?.coordinates, 0);
  const addressSplit = fullAddress?.split(',');

  const initialAddress =
    siteAddress !== undefined && latitude !== undefined && longitude !== undefined && fullAddress !== undefined
      ? {
          latitude,
          longitude,
          loc: {
            line1: safeFirst(addressSplit)?.trim(),
            line2: addressSplit.slice(1).join(',').trim(),
          },
        }
      : null;

  const composeProps = initialAddress ? {initialAddress} : {};

  const handleSheetChange = useCallback(index => {
    mainBottomSheetRef.current?.snapToIndex(index);
    setSheetIndex(index);
  }, []);
  const handleChangeLocationPress = useCallback(() => {
    mainBottomSheetRef.current?.dismiss();
    changeLocationBottomSheetRef.current?.present();
  }, []);

  const handleCloseLocationBottomSheet = useCallback(() => {
    changeLocationBottomSheetRef.current?.dismiss();
    mainBottomSheetRef.current?.present();
  }, []);

  const handleLocationChangeBottomSheetClose = useCallback(() => {
    mainBottomSheetRef.current?.present();
  }, []);

  const handleSuccess = async data => {
    const siteIdFromCreate = data?.createsites?.sites?._id || data?.updatesites?.sites?._id;

    let simproPayload = {
      body: {
        Name: siteName,
        Address: {
          Address: `${address?.loc?.line1}, ${address?.loc?.line2}`,
        },
        Customers: [parseInt(userDetails?.profile?.externalCustomerId)],
      },
    };

    try {
      let simproPayloadId;
      if (data) {
        dispatch(setIsLoading(true));
        if (!isNaN(parseInt(userDetails?.profile?.externalCustomerId))) {
          if (isUpdate) {
            simproPayload.siteID = externalSiteId;
            simproPayloadId = externalSiteId;
            await simproUpdateSite(simproPayload).unwrap();
          } else {
            const simproApiCreateResponse = await simproCreateSite(simproPayload).unwrap();
            simproPayloadId = simproApiCreateResponse?.ID;
            await updateSite({
              variables: {
                id: siteIdFromCreate,
                updates: {externalSiteId: simproApiCreateResponse?.ID?.toString()},
              },
            });
          }
        }

        if (jobId) {
          const response = await updateJob({
            variables: {
              id: jobId,
              updates: {siteId: siteIdFromCreate},
            },
          });

          if (response) {
            dispatch(setIsLoading(false));
            toast.show(isUpdate ? translations?.siteUpdated : translations?.siteAdded, {type: 'success'});
          }
        }
      }
      const targetRoute = {
        name: 'SiteList',
        params: {
          jobId,
          siteId: siteIdFromCreate,
          params: isAccountScreen && 'accountScreen',
          externalSiteId: simproPayloadId,
        },
      };
      dispatch(setIsLoading(false));
      navigation.reset({index: 0, routes: [targetRoute]});
    } catch (error) {
      dispatch(setIsLoading(false));
      console.error('Error updating job:', error);
      const firstError = safeFirst(error?.data?.errors);
      toast.show(firstError?.message, {type: 'danger'});
    }
  };

  const handleValidation = variables => {
    const inputCoords = variables?.sites?.address?.location?.coordinates;

    // Check for existing coordinates in allSiteData
    const duplicate = allSiteData?.allsitess?.sitess?.some(site => {
      const siteCoords = site?.address?.location?.coordinates;
      // Simple direct comparison; can add parseFloat or precision check if needed
      return (
        Array.isArray(siteCoords) &&
        siteCoords.length === 2 &&
        safeGet(siteCoords, 0) === safeGet(inputCoords, 0) &&
        safeGet(siteCoords, 1) === safeGet(inputCoords, 1)
      );
    });

    if (duplicate) {
      toast.show('Address already in use. Please choose another to proceed.', { type: 'danger', placement: 'top' });
      return true; // prevent further action
    } else {
      return false
    }
  };

  const getVariables = address => {
    const variables = isUpdate
      ? {
          id: siteId,
          updates: {
            address: {
              address: `${address?.loc?.line1}, ${address?.loc?.line2}`,
              location: {
                type: 'Point',
                coordinates: [address.longitude, address.latitude],
              },
            },
            name: siteName,
          },
        }
      : {
          sites: {
            address: {
              address: `${address?.loc?.line1}, ${address?.loc?.line2}`,
              location: {
                type: 'Point',
                coordinates: [address.longitude, address.latitude],
              },
            },
            name: siteName,
            userId,
          },
        };
    return variables;
  };

  useFocusEffect(
    useCallback(() => {
      if (!getSiteData && mainBottomSheetRef.current) {
        mainBottomSheetRef.current.present();
      }

      return () => {
        mainBottomSheetRef.current?.dismiss();
      };
    }, [getSiteData]),
  );

  if (getSiteData) {
    return <LoadingScreen />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.whiteColor} />
      <MapComponent {...composeProps} />
      <IconButton
        style={[styles.backButton, Platform.OS === 'ios' ? styles.iosSpacing : styles.androidSpacing]}
        icon="arrow-left"
        iconColor="#fff"
        containerColor='transparent'
        onPress={() =>
          navigation.reset({
            index: 0,
            routes: [{name: 'SiteList', params: {jobId, siteId, params: isAccountScreen && 'accountScreen'}}],
          })
        }
      />

      <CustomBottomSheetModal
        ref={mainBottomSheetRef}
        showBackDrop={false}
        enablePanDownToClose={false}
        enableDynamicSizing={false}
        snapPoints={SNAP_POINTS}
        onChange={handleSheetChange}
        applyPaddingBottom={false}
        withBottomSheetView>
        <EnterAddressBottomSheet
          sheetIndex={sheetIndex}
          id={jobId}
          handleSheetChange={handleSheetChange}
          mutation={mutationDocument}
          Validation={handleValidation}
          getVariables={({address}) => getVariables(address)}
          refetchQueries={[
            {
              query: AllGraphqlConstant.GET_JOBS_WITH_FILTERS,
              variables: { sort: { dueDate: 1 }, limit: 50, stageNin: 'deleted', },
            },
            {
              query: AllGraphqlConstant.GET_JOB_MEDIA_QUERY,
              variables: {jobId},
            },
            {
              query: AllGraphqlConstant.GET_JOB_QUERY,
              variables: {id: jobId},
            },
          ]}
          onSuccess={handleSuccess}
          handleChangeLocationPress={handleChangeLocationPress}
        />
      </CustomBottomSheetModal>

      <CustomBottomSheetModal
        ref={changeLocationBottomSheetRef}
        showBackDrop
        applyHorizontalPadding={false}
        enableDynamicSizing={false}
        applyPaddingBottom={false}
        onDismiss={handleLocationChangeBottomSheetClose}>
        <LocationChangeBottomSheet onClose={handleCloseLocationBottomSheet} />
      </CustomBottomSheetModal>
    </SafeAreaView>
  );
}
