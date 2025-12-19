import React, {useCallback, useEffect, useRef, useState} from 'react';
import {FlatList, SafeAreaView, Text, TouchableWithoutFeedback, View, StatusBar, Platform} from 'react-native';
import {Button, TextInput, useTheme} from 'react-native-paper';
import {useFocusEffect} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useQuery, useMutation} from '@apollo/client';

import createStyles from './style';
import CommonAppBarHeader from '../../shared/commonComponents/commonAppBarHeader';
import AllGraphqlConstant from '../../shared/graphQl/allGraphQlConstants';
import LoadingScreen from '../../shared/commonComponents/loadingScreen';
import {useToast} from 'react-native-toast-notifications';
import {safeFirst} from '../../shared/utils/helper/safeArrayAccess';
import EditIcon from '../../assets/SVG/EditIcon';
import PlusIcon from '../../assets/SVG/PlusIcon';
import VerticalDotsMenu from '../../shared/commonComponents/verticalDotsMenu';
import TrashIcon from '../../assets/SVG/TrashIcon';
import CustomBottomSheetModal from '../../shared/commonComponents/customBottomSheetModal';
import {
  useCreateSimproJobMutation,
  useDeleteSimproSiteMutation,
  useUpdateSimproJobMutation,
} from '../../shared/api/simproServices';
import {useSelector} from 'react-redux';
import {capitalizeFirstLetter, format12HourTime, parseDateTime} from '../../shared/utils/helper/function';
import useThemedStyles from '../../shared/utils/theme/useThemedStyles';

const SiteList = ({navigation, route}) => {
  const {params: {jobId, siteId, externalInspectorId} = {}} = route || {};
  const styles = useThemedStyles(createStyles);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];
  const userDetails = useSelector(state => state.users.userDetails);
  const isCompanyCustomer = userDetails?.roles === 'customerStaff';
  const companyCustomerId = userDetails?.profile?.parentCustomerId;

  const isAccountScreen = route?.params === 'accountScreen' || route?.params?.params === 'accountScreen';

  const [userId, setUserId] = useState(null);
  const [siteName, setSiteName] = useState('');
  const [selectedSiteId, setSelectedSiteId] = useState(siteId);
  const [selectedSimproSiteId, setSelectedSimproSiteId] = useState(externalInspectorId);
  const [isUpdateSite, setUpdateSite] = useState(false);

  const toast = useToast();
  const theme = useTheme();
  const bottomSheetModalRef = useRef(null);

  const {
    rightButton,
    savedAddressStyle,
    flex1,
    noDataMain,
    noDataText,
    noDataButton,
    modalInput,
    modalLabelText,
    currentSelectedStyle,
    siteNameStyle,
    siteSubtitle,
    doneBtnWrapper,
    row,
    leftSection,
    doneButton,
    flexMain,
    dotsContainer,
    backgroundWhite,
    addSectionMain,
    backgroundDark
  } = styles;

  const {loading, data, refetch} = useQuery(AllGraphqlConstant.GET_SITES_LIST, {
    variables: { userId: isCompanyCustomer ? companyCustomerId : userId, statusNin: 'deleted' },
    skip: !userId,
    fetchPolicy: 'network-only',
  });

  const {
    loading: getJobLoading,
    data: jobData,
    refetch: jobRefetch,
  } = useQuery(AllGraphqlConstant.GET_JOB_BY_ID, {
    variables: {id: jobId},
    skip: !jobId,
  });

  const [assignSiteToJob] = useMutation(AllGraphqlConstant.UPDATE_JOB_MUTATION);
  const [deleteSite] = useMutation(AllGraphqlConstant.DELETE_SITE);
  const [deleteSiteFromSimpro, {isLoading: simproDeleteLoading}] = useDeleteSimproSiteMutation();
  const [createSimproJob, {isLoading: createSimproJobLoading}] = useCreateSimproJobMutation();
  const [updateSimproJob, {isLoading: updateSimproJobLoading}] = useUpdateSimproJobMutation();

  const isLoading = [loading, getJobLoading, simproDeleteLoading, createSimproJobLoading, updateSimproJobLoading].some(
    Boolean,
  );

  const fetchUserId = useCallback(async () => {
    const id = await AsyncStorage.getItem('userId');
    if (id) {
      setUserId(id);
    }
  }, []);

  const handleAddSite = () => {
    if (bottomSheetModalRef.current) {
      bottomSheetModalRef.current.present();
    }

    setSiteName('');
    setSelectedSiteId('');
    setUpdateSite(false);
  };

  const handleValidation = () => {
    const duplicate = data?.allsitess?.sitess?.some(site => {
      const sitesName = site.name?.trim()?.toLowerCase();
      const currentSiteName = siteName?.trim()?.toLowerCase();
      return sitesName && currentSiteName && sitesName === currentSiteName;
    });

    if (duplicate) {
      toast.show('Site Name in use. Please choose another to proceed.', {type: 'danger', placement: 'top'});
      return false;
    }
    return true;
  };

  const handleConfirmSiteName = () => {
    if (!siteName.trim()) {
      return;
    }
    const response = handleValidation();

    if (response) {
      if (bottomSheetModalRef.current) {
        bottomSheetModalRef.current?.dismiss();
      }

      navigation.navigate('CreateJobLocationSelection', {
        jobId,
        siteName,
        userId,
        siteId: selectedSiteId,
        isUpdate: isUpdateSite,
        isAccountScreen,
      });
      setSiteName('');
    }
  };

  const handleBackNavigation = () => {
    const target = isAccountScreen ? {name: 'AccountTab', params: {screen: 'Account'}} : null;

    if (target) {
      navigation.reset({index: 0, routes: [target]});
    } else {
      navigation.navigate('UpdateJob', {jobId});
      // navigation.goBack();
    }
  };

  const handleSelectSite = item => {
    setSelectedSiteId(item._id);
    setSelectedSimproSiteId(item.externalSiteId);
  };

  const handleDone = async () => {
    const job = jobData?.getjobs?.jobs;
    const customerId = parseInt(userDetails?.profile?.externalCustomerId);

    const variables = {
      id: jobId,
      updates: {siteId: selectedSiteId},
    };

    const simproPayload = {
      body: {
        Type:
          job?.jobType?.typeName === 'Prepaid' ||
          job?.jobType?.typeName === 'Service' ||
          job?.jobType?.typeName === 'Project'
            ? job?.jobType?.typeName
            : 'Service',
        Customer: customerId,
        // Description: job?.description,
        Name: job?.name,
        Notes: job?.notes,
        Stage: capitalizeFirstLetter(job?.status),
        Site: parseInt(selectedSimproSiteId),
        DateIssued: parseDateTime(jobData?.getjobs?.jobs?.dateIssued),
        DueDate: parseDateTime(jobData?.getjobs?.jobs?.dueDate),
        DueTime: format12HourTime(jobData?.getjobs?.jobs?.preferredEndTime),
        ...(job?.workOrderNo && {
          OrderNo: String(job?.workOrderNo),
        }),
      },
    };

    try {
      if (!isNaN(customerId)) {
        if (job?.externalJobId === null) {
          const simproApiResponse = await createSimproJob(simproPayload).unwrap();
          variables.updates.jobId = simproApiResponse?.ID?.toString();
        } else {
          delete simproPayload.body.Type;
          simproPayload.jobID = parseInt(job.externalJobId);
          await updateSimproJob(simproPayload).unwrap();
        }
      }
      const response = await assignSiteToJob({variables});

      if (response) {
        toast.show(translations?.successMessageSiteAdded, {type: 'success'});

        navigation.reset({
          index: 0,
          routes: [{name: 'HomeTab', params: {screen: 'Home'}}],
        });
      } else {
        toast.show(translations?.failedToAssignSite, {type: 'danger'});
      }
    } catch (err) {
      const firstError = safeFirst(err?.data?.errors);
      toast.show(firstError?.message ?? translations?.errorAssignSite, {type: 'danger'});
      navigation.reset({
        index: 0,
        routes: [{name: 'HomeTab', params: {screen: 'Home'}}],
      });
    }
  };

  const renderItem = ({item}) => {
    const isSelected = item._id === selectedSiteId && !isAccountScreen;

    const handleEditPress = e => {
      bottomSheetModalRef.current?.present();
      setSiteName(item.name);
      handleSelectSite(item);
      setUpdateSite(true);
    };

    const handleDeleteSite = async () => {
      try {
        const variables = {
          id: item._id,
        };
        const simproPayload = {
          siteID: item?.externalSiteId,
        };
        const simproDeleteRes = await deleteSiteFromSimpro(simproPayload).unwrap();
        if (!simproDeleteRes) {
          return;
        }

        const response = await deleteSite({variables});
        if (response) {
          refetch();
          jobRefetch();
        }
      } catch (error) {
        console.error('error: ', error);
        const firstError = safeFirst(error?.data?.errors);
        toast.show(firstError?.message, {type: 'danger'});
      }
    };

    const handleSelect = () => {
      handleSelectSite(item);
    };

    const VERTICAL_MENU_ITEMS = [
      {id: 1, title: 'edit', icon: EditIcon, style: {color: 'rgba(51, 51, 51, 1)'}, callBack: handleEditPress},
      {id: 2, title: 'delete', icon: TrashIcon, color: 'red', callBack: handleDeleteSite},
    ];

    const siteAddress = item?.address?.address?.trim();
    return (
      <View style={row}>
        {/* Left Section: Site info */}
        <TouchableWithoutFeedback onPress={handleSelect}>
          <View style={leftSection}>
            <View style={flexMain}>
              <Text style={siteNameStyle}>{item.name}</Text>
              {isSelected && <Text style={currentSelectedStyle}>{translations?.currentlySelected}</Text>}
            </View>
            <Text style={siteSubtitle}>{siteAddress?.length ? siteAddress : 'No address available'}</Text>
          </View>
        </TouchableWithoutFeedback>

        {/* Right Section: Edit Section */} 
        {/* <View style={dotsContainer} onStartShouldSetResponder={() => true}>
          <VerticalDotsMenu items={VERTICAL_MENU_ITEMS} />
        </View> */}
      </View>
    );
  };

  useFocusEffect(
    useCallback(() => {
      refetch();
      jobRefetch();
    }, []),
  );

  useEffect(() => {
    fetchUserId();
  }, []);

  const sites = data?.allsitess?.sitess || [];

  return (
    <SafeAreaView style={flex1}>
      <StatusBar barStyle={'dark-content'} backgroundColor={theme.colors.whiteColor} />
      <CommonAppBarHeader
        title={translations?.siteAddress}
        navigation={navigation}
        showShadow
        handleBackNavigation={handleBackNavigation}
      />

      {loading && getJobLoading && !userId ? (
        <LoadingScreen />
      ) : (
        <>
          <View style={[flex1,backgroundDark]}>
            {/* <View style={addSectionMain}>
              <TouchableWithoutFeedback onPress={handleAddSite}>
                <View style={flexMain}>
                  <PlusIcon />
                  <Text style={rightButton}>{translations.addSite}</Text>
                </View>
              </TouchableWithoutFeedback>
            </View> */}
            {sites.length ? (
              <FlatList
                data={sites}
                style={backgroundWhite}
                renderItem={renderItem}
                ListHeaderComponent={<Text style={savedAddressStyle}>{translations?.savedAddress}</Text>}
                keyExtractor={item => item?._id?.toString() ?? Math.random().toString()}
                showsVerticalScrollIndicator={false}
              />
            ) : (
              <View style={[noDataMain]}>
                <Text style={noDataText}>{translations?.errorAddSite}</Text>
                {/* <Button
                  mode="contained"
                  style={noDataButton}
                  labelStyle={noDataButton}
                  onPress={handleAddSite}
                  compact={true}>
                  + {translations?.addSite}
                </Button> */}
              </View>
            )}
          </View>

          {!isAccountScreen && selectedSiteId && sites.length && (
            <View style={doneBtnWrapper}>
              <Button
                mode="contained"
                onPress={handleDone}
                disabled={!selectedSiteId}
                style={doneButton}
                labelStyle={modalLabelText}
                loading={isLoading}
                compact={true}>
                {translations?.submit}
              </Button>
            </View>
          )}
        </>
      )}

      <CustomBottomSheetModal
        ref={bottomSheetModalRef}
        withBottomSheetView={true}
        snapPoints={Platform.OS === 'ios' ? ['32%', '40%'] : ['50%']}
        enableDynamicSizing={Platform.OS === 'ios' ? false : true}>
        <TextInput
          label="Enter Site Name"
          mode="outlined"
          value={siteName}
          onChangeText={setSiteName}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="default"
          style={modalInput}
        />
        <Button
          mode="contained"
          onPress={handleConfirmSiteName}
          disabled={!siteName.trim()}
          style={{borderRadius: 5}}
          labelStyle={modalLabelText}
          compact={true}>
          {translations?.continue}
        </Button>
        {/* <Button onPress={() => setModalVisible(false)} style={modalCancel} labelStyle={modalLabelText}>
              Cancel
            </Button> */}
      </CustomBottomSheetModal>
    </SafeAreaView>
  );
};

export default SiteList;
