import React, {useCallback, useContext, useEffect, useState} from 'react';
import {View, Text, FlatList, TouchableOpacity, SafeAreaView} from 'react-native';
import { Button, Divider, Icon, TextInput, useTheme} from 'react-native-paper';
import CommonAppBarHeader from '../../../shared/commonComponents/commonAppBarHeader';
import useThemedStyles from '../../../shared/utils/theme/useThemedStyles';
import createJobStyles from './styles';
import {useMutation, useQuery} from '@apollo/client';
import AllGraphqlConstant from '../../../shared/graphQl/allGraphQlConstants';
import {useFocusEffect} from '@react-navigation/native';
import LoadingScreen from '../../../shared/commonComponents/loadingScreen';
import {ThemeContext} from '../../../shared/utils/theme/themeContext';
import createCommonStyle from '../../../shared/commonStyles';
import {useUpdateSimproJobMutation} from '../../../shared/api/simproServices';
import {useSelector} from 'react-redux';
import {
  useFilterInspectorDataMutation,
  useSendEmailMutation,
  useSendNotificationMutation,
} from '../../../shared/api/authServices';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useToast} from 'react-native-toast-notifications';
import FilterSelection from '../../../shared/commonComponents/filterSelection.js';
import MarkerIcon from '../../../assets/SVG/MarkerIcon.js';
import SearchIcon from '../../../assets/SVG/SearchIcon.js';
import {localDateString, milesToKilometers} from '../../../shared/utils/helper/function.js';
import {safeFirst, safeGet} from '../../../shared/utils/helper/safeArrayAccess';
import moment from 'moment';

const USER_ROLE = 'inspector';

const SelectInspectorScreen = ({navigation, route}) => {
  const {jobId, preSelected, simproJobId, jobData} = route?.params;

  const [selectedId, setSelectedId] = useState(null); // single user _id
  const [selectedInspectorId, setSelectedInspectorId] = useState(null); // single inspectorId (int)
  const [searchText, setSearchText] = useState('');
  const [defaultInspectors, setDefaultInspectors] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('');
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [selectedInspector, setSelectedInspector] = useState();

  const theme = useTheme();
  const toast = useToast();
  const styles = useThemedStyles(createJobStyles);
  const {
    containerMain,
    doneText,
    listContent,
    separator,
    noInspectorText,
    paddingExtra,
    searchInput,
    bottomButtonData,
  } = styles;
  const {currentTheme} = useContext(ThemeContext);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const commonStyles = createCommonStyle(currentTheme);
  const {flexContainer} = commonStyles;

  const {error, data, refetch} = useQuery(AllGraphqlConstant.GET_ALL_USER, {
    variables: {roles: USER_ROLE},
    skip: !USER_ROLE,
  });

  const {data: siteData} = useQuery(AllGraphqlConstant.GET_SITE_BY_ID, {
    variables: {id: jobData?.siteId},
    skip: !jobData?.siteId,
  });

  const {data: installationType} = useQuery(AllGraphqlConstant.GET_DESCRIPTION_TYPES, {
    variables: {id: jobData?.installationTypeId},
  });
  const InstallationTypeData = installationType?.allinstallationTypess?.installationTypess || [];

  const coordinates = siteData?.getsites?.sites?.address?.location?.coordinates;
  const Longitude = safeGet(coordinates, 0);
  const Latitude = safeGet(coordinates, 1);

  const [updateJob, {loading: updateJobLoading}] = useMutation(AllGraphqlConstant.UPDATE_JOB_MUTATION);
  const [createjobAssignments, {loading: jobAssignmentLoading}] = useMutation(AllGraphqlConstant.CREATE_JOB_ASSIGNMENT);
  const [updateSimproJob, {isLoading: updateSimproJobLoading}] = useUpdateSimproJobMutation();
  const [sendNotification, {isLoading: SendNotificationLoading}] = useSendNotificationMutation(); // TODO: Uncomment when notifications are needed
  const [sendEmail, {isLoading: loginLoading}] = useSendEmailMutation();

  const [filterInspectorData] = useFilterInspectorDataMutation();

  const isLoading = [jobAssignmentLoading, updateSimproJobLoading, updateJobLoading, SendNotificationLoading].some(
    Boolean,
  );

  useEffect(() => {
    if (preSelected) {
      const initial = Array.isArray(preSelected) ? safeFirst(preSelected) : preSelected;
      setSelectedId(initial?._id);
      setSelectedInspectorId(parseInt(initial?.profile?.externalInspectorId));
    }
  }, [preSelected]);

  const toggleSelection = (id, inspectorId, profileInfo) => {
    if (id === selectedId) {
      setSelectedId(null);
      setSelectedInspectorId(null);
      setSelectedInspector(null);
    } else {
      setSelectedId(id);
      const normalizedInspectorId = parseInt(inspectorId);
      setSelectedInspectorId(!isNaN(normalizedInspectorId) ? normalizedInspectorId : null);
      setSelectedInspector(profileInfo);
    }
  };

  const BackToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.reset({index: 0, routes: [{name: 'HomeTab', params: {screen: 'Home'}}]});
    }
  };

  const handleAssignmentMail = async () => {
    try {
      const formattedDate = moment(jobData?.dueDate).format('MM/DD/YYYY HH:mm:ss');
      const parsedDueDate = moment(
        formattedDate !== 'Invalid date' ? formattedDate : jobData?.dueDate,
        'MM/DD/YYYY HH:mm:ss',
      ).toDate();

      const firstEmail = safeFirst(selectedInspector?.emails);
      let response = await sendEmail({
        email: firstEmail?.address,
        params: {
          inspectorName: `${selectedInspector?.profile?.firstName} ${selectedInspector?.profile?.lastName}`,
          jobName: jobData?.name,
          dueDate: localDateString(parsedDueDate),
        },
        identifier: 'job-assignment-inspector',
      }).unwrap();

      if (response.status === 'ok') {
        return true;
      }
    } catch (error) {
      throw error;
    }
  };

  const handleDone = async () => {
    const simproPayload = {
      body: {
        Technicians: selectedInspectorId ? [selectedInspectorId] : [],
      },
      jobID: parseInt(jobData?.externalJobId),
    };

    const jobAssignmentPayload = {
      jobAssignments: {
        createdAt: new Date(),
        status: 'assigned',
        jobId: jobId,
      },
    };

    try {
      const AdminId = await AsyncStorage.getItem('userId');
      const users = data?.allusers?.userss;
      const selectedUser = users?.find(user => user._id === selectedId);
      jobAssignmentPayload.jobAssignments.assignedBy = AdminId;
      jobAssignmentPayload.jobAssignments.contractorId = selectedUser?._id;

      const responseAssignment = await createjobAssignments({
        variables: jobAssignmentPayload,
      });

      if (selectedInspectorId) {
        await updateSimproJob(simproPayload).unwrap();
      }

      const res = await updateJob({
        variables: {
          id: jobId,
          updates: {
            contractorAssignmentInfo: selectedUser
              ? [
                  {
                    contractorId: selectedUser._id,
                    jobAssignmentId: responseAssignment.data.createjobAssignments.jobAssignments._id,
                  },
                ]
              : [],
          },
        },
      });

      if (res) {
        const payload = {notificationFor: 'job', data: {notificationName: 'assignInspector', jobId: jobId}};
        handleAssignmentMail();
        // await sendNotification(payload).unwrap();
        BackToPreviousScreen();
      }
    } catch (error) {
      const firstError = safeFirst(error?.data?.errors);
      toast.show(firstError?.message, {type: 'danger'});
    }
  };

  const filteredInspectors = defaultInspectors?.filter(inspector => {
    const fullName = inspector?.profile?.name
      ? ` ${inspector.profile.name}`?.toLowerCase()
      : `${inspector.profile.firstName ?? ''} ${inspector.profile.lastName ?? ''}`?.toLowerCase();
    return fullName.includes(searchText?.toLowerCase());
  });

  const renderItem = ({item}) => {
    const isSelected = selectedId === item._id;

    const firstReviewRating = safeFirst(item?.reviewRatingData);
    const rating = firstReviewRating?.rating || item?.averageRating || 0;
    const distanceMiles = item?.distanceInKm;
    const distanceKm = milesToKilometers(distanceMiles);
    const isEligible = item?.profile?.status === 'active';
    const fullName = item?.profile?.name
      ? ` ${item.profile.name}`
      : `${item.profile.firstName ?? ''} ${item.profile.lastName ?? ''}`;
    return (
      <TouchableOpacity
        style={[styles.cardAssignInspector, !isEligible && styles.disabledCard, isSelected && styles.highlightBtn]}
        onPress={() => toggleSelection(item._id, item?.profile?.externalInspectorId, item)}>
        <View style={styles.row}>
          <View style={styles.info}>
            <Text style={[styles.name]}>
              {fullName?.trim() === "" ? "No Name" : fullName?.trim()}
            </Text>

            {/* Rating */}
            <View style={styles.ratingRow}>
              {[...Array(5)].map((_, idx) => (
                <Icon key={idx} source={rating >= idx + 1 ? 'star' : 'star-outline'} size={16} color="#f5c518" />
              ))}
              <Text style={styles.ratingText}>({rating.toFixed(1)})</Text>
            </View>

            {/* Distance */}
            {distanceKm != null && (
              <View style={styles.distanceRow}>
                <MarkerIcon size="small" />
                <Text style={styles.distanceText}>{distanceKm?.toFixed(1)} km away</Text>
              </View>
            )}
          </View>

          {/* Eligibility & Selection */}
          <View style={styles.statusColumn}>
            <View style={styles.statusRow}>
              <Icon source="check-circle-outline" color={isSelected ? '#009F4D' : '#D3D3D3'} size={24} />
            </View>

            <Text style={[styles.statusText, {color: isEligible ? '#28a745' : '#dc3545'}]}>
              {isEligible ? 'Available' : 'Not Eligible'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, []),
  );

  const handleData = () => {
    const firstInstallationType = safeFirst(InstallationTypeData);
    if (!firstInstallationType?.licenses) {
      setDefaultInspectors([]);
      return;
    }
    const allowedLicenses = new Set(firstInstallationType.licenses);

    const filteredUsers = data.allusers.userss.filter(user => {
      const userLicenses = user?.inspectorInfo?.map(info => info.licenseId).filter(Boolean) || [];

      // Ensure user has at least one license to check
      if (userLicenses.length === 0) return false;

      // Only return user if ALL their licenses exist in the allowed list
      return userLicenses.every(licenseId => allowedLicenses.has(licenseId));
    });

    setDefaultInspectors(filteredUsers);
    setSelectedFilter('');
  };

  useEffect(() => {
    const firstInstallationType = safeFirst(InstallationTypeData);
    if (data?.allusers?.userss && firstInstallationType?.licenses?.length) {
      handleData();
    }
  }, [data, InstallationTypeData]);

  if (error) {
    return (
      <View>
        <Text style={doneText}>{translations?.notAssignedInspector}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[flexContainer, { backgroundColor: theme.dark && theme.colors.blackColor }]}>
      <CommonAppBarHeader
        navigation={navigation}
        title={translations?.selectUser}
        handleBackNavigation={BackToPreviousScreen}
        showShadow>
        <FilterSelection showFilter={true} setIsFilterVisible={setIsFilterVisible} isFilterVisible={isFilterVisible}>
          <View style={styles.commonBtnMain}>
            <TouchableOpacity
              style={styles.commonBtn}
              onPress={async () => {
                if (!Longitude && !Latitude) {
                  toast.show('Job Location Not Found!', { type: 'warning', placement: 'top' });
                  return;
                }
                const payload = { longitude: Longitude, latitude: Latitude, sortField: 'rank' };
                const response = await filterInspectorData(payload).unwrap();
                setSelectedFilter('rank');
                setDefaultInspectors(response?.data?.list);
                setIsFilterVisible(false);
              }}>
              <Text style={[{ ...theme.fonts.ttCommonsProMediumLarge, color: theme.dark ? theme.colors.whiteColor : theme.colors.blackColor }, selectedFilter === "rank" && { color: theme.colors.primary }]}>Rank</Text>
            </TouchableOpacity>
            <Divider />
            <TouchableOpacity
              style={styles.commonBtn}
              onPress={async () => {
                if (!Longitude && !Latitude) {
                  toast.show('Job Location Not Found!', { type: 'warning', placement: 'top' });
                  return;
                }
                const payload = { longitude: Longitude, latitude: Latitude, distance: 5000, sortField: 'distance' };
                const response = await filterInspectorData(payload).unwrap();
                setSelectedFilter('distance');
                setDefaultInspectors(response?.data?.list);
                setIsFilterVisible(false);
              }}>
              <Text style={[{ ...theme.fonts.ttCommonsProMediumLarge, color :  theme.dark? theme.colors.whiteColor : theme.colors.blackColor }, selectedFilter === "distance" && { color: theme.colors.primary }]}>
                Distance
              </Text>
            </TouchableOpacity>
          </View>
          <Button
            mode="contained"
            style={styles.clearBtn}
            labelStyle={[theme.fonts.ttCommonsProSemiBoldNormal, { color: theme.dark ? theme.colors.whiteColor : theme.colors.whiteColor }]}
            onPress={() => {
              handleData();
              setSelectedFilter('');
              setIsFilterVisible(false);
            }}
            compact={true}>
            Clear
          </Button>
        </FilterSelection>
      </CommonAppBarHeader>
      <TextInput
        placeholder="Search by inspector name"
        value={searchText}
        onChangeText={text => setSearchText(text)}
        mode="outlined"
        placeholderTextColor={theme.colors.gray1}
        outlineColor={theme.colors.gray1}
        activeOutlineColor={theme.colors.gray1}
        left={<TextInput.Icon icon={SearchIcon} style={{backgroundColor: 'transparent'}} />}
        style={searchInput}
      />
      <Divider style={styles.divider} />
      <View style={[containerMain]}>
        {isLoading ? (
          <LoadingScreen />
        ) : defaultInspectors?.length > 0 ? (
          <FlatList
            data={filteredInspectors}
            keyExtractor={item => item._id}
            renderItem={renderItem}
            contentContainerStyle={listContent}
            ItemSeparatorComponent={() => <View style={separator} />}
          />
        ) : (
          <View style={paddingExtra}>
            <Text style={noInspectorText}>{translations?.noInspector ?? 'No Inspector Found!!'}</Text>
          </View>
        )}
      </View>
      <View style={bottomButtonData}>
        <Button
          mode="contained"
          style={styles.assignInspectorBtn}
          labelStyle={{ ...theme.fonts.ttCommonsProSemiNormal, color: theme.dark ? theme.colors.whiteColor : theme.colors.whiteColor }}
          onPress={handleDone}
          loading={isLoading}
          disabled={!selectedId}>
          {translations?.AssignSelectedInspector ?? "Assign Selected Inspector"}
        </Button>
      </View>
    </SafeAreaView>
  );
};

export default SelectInspectorScreen;
