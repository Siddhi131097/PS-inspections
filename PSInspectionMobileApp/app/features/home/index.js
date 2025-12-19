import React, {useCallback, useEffect, useState, useMemo} from 'react';
import {View, Text, FlatList, TouchableOpacity, StatusBar, RefreshControl, ScrollView, SafeAreaView} from 'react-native';
import {Button, Divider, Icon, TextInput, useTheme} from 'react-native-paper';
import {useFocusEffect} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import {useToast} from 'react-native-toast-notifications';

// Component and utilities
import JobCard from './components/JobCard';
import LogoHeader from '../../shared/commonComponents/logoHeader';
import LoadingScreen from '../../shared/commonComponents/loadingScreen';
import useThemedStyles from '../../shared/utils/theme/useThemedStyles';
import createStyles from './styles';
import SearchIcon from '../../assets/SVG/SearchIcon';
import DropDownMenu from '../../shared/commonComponents/dropDownMenu';
import NotFound from './subComponent/NoDataPage';
import JobCardView from '../create-job-step-2/components/JobCardView';
import CustomDatePicker from '../../shared/commonComponents/customDatePicker';
import JobCardSkeleton from './components/JobCardSkeleton';
import JobCardViewSkeleton from '../create-job-step-2/components/JobCalendarView/skeletonLoader/JobCardViewSkeleton';
import RefreshIconButton from '../../shared/commonComponents/refreshIconButton';
import useJobsData from './hooks/useJobsData';
import debounce from 'lodash.debounce';
import { getTodayDateKey } from '../inspector-home-screen';

// Static filters
// Required order: Progress, Pending, Completed, Today, Select a Date, All Jobs
const filters = ['Today', 'Tomorrow', 'progress', 'completed', 'pending', 'All Jobs', 'Select a Date'];
const inspectorFilters = [...filters, 'assigned'];
const adminFilter = ['progress', 'pending', 'completed', 'All Jobs'];
const parentOptions = [5, 10, 20, 30];

export const getLocalDateKey = (d) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const Home = ({navigation}) => {
  const theme = useTheme();
  const toast = useToast();
  const styles = useThemedStyles(createStyles);

  const {
    flex1,
    containerMain,
    filterContainer,
    filterButton,
    activeFilter,
    inactiveFilter,
    activeFilterText,
    inactiveFilterText,
    header,
  } = styles;

  const userDetails = useSelector(state => state.users.userDetails);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const isInspector = userDetails?.roles === 'inspector';
  const isAdmin = userDetails?.roles === 'admin';
  const isCustomer = userDetails?.roles === 'customer';
  const isCompanyCustomer = userDetails?.roles === 'customerStaff';
  const companyCustomerId = userDetails?.profile?.parentCustomerId;
  
  // Local state
  const [selectedFilter, setSelectedFilter] = useState(isAdmin ? 'progress' : 'Today');
  const [refreshing, setRefreshing] = useState(false);
  const [userId, setUserId] = useState(null);
  const [isOffline, setIsOffline] = useState(false);
  const [showLoading, setShowLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [isFilterVisible, setFilterVisibility] = useState(false);
  const [selectedDistance, setSelectedDistance] = useState(5);
  const [selectedAssignmentFilter, setSelectedAssignmentFilter] = useState(null);
  const [isCardView, setIsCardView] = useState(true); // true = card, false = list
  const [selectedDate, setSelectedDate] = useState(getTodayDateKey());

  // Custom hook for jobs data and API calls
  const {
    jobs,
    currentLocation,
    hasMore,
    isFilterApplied,
    loading,
    error,
    isFetchingMore,
    refetch,
    loadMoreJobs,
    fetchUserLocation,
    handleFilterSubmission,
    clearDistanceFilter,
    jobSchedulesData,
    handleSearchInput,
    syncJobsFilters,
  } = useJobsData({
    selectedFilter,
    selectedAssignmentFilter,
    isOffline,
    userId,
    companyCustomerId,
    isCustomer,
    isCompanyCustomer,
    isInspector,
    isAdmin,
    selectedDate
  });

  useEffect(() => {
    if (isAdmin) {
      setSelectedFilter('progress');
    }
  }, [isAdmin]);

  useEffect(() => {
    syncJobsFilters();
  }, [selectedFilter, selectedDate, syncJobsFilters]);
  
  const isDateFilterActive = useMemo(() => ['Today', 'Tomorrow', 'Select a Date'].includes(selectedFilter), [selectedFilter]);

  // Get date key for cache loading
  const dateKey = useMemo(() => {
    if (!isDateFilterActive) return null;
    if (selectedDate) return selectedDate;
    if (selectedFilter === 'Today') return getTodayDateKey();
    if (selectedFilter === 'Tomorrow') {
      const t = new Date();
      t.setDate(t.getDate() + 1);
      return getLocalDateKey(t); // use local 
    }
    return null;
  }, [isDateFilterActive, selectedDate, selectedFilter]);

  // Transform schedule data into displayable format
  const transformedScheduleData = useMemo(() => {
    if (!Array.isArray(jobSchedulesData) || jobSchedulesData.length === 0) return [];

    return jobSchedulesData.flatMap(scheduleItem => {
      const jobInfo = scheduleItem?.jobScheduleInfo;
      if (!jobInfo) return [];

      const schedules = scheduleItem?.schedules || [];
      const baseData = {
        jobId: scheduleItem.jobId || jobInfo._id,
        name: jobInfo.name,
        dueDate: jobInfo.dueDate,
        stage: jobInfo.stage || scheduleItem.jobStage,
        siteAddress: jobInfo.siteAddress,
        status: scheduleItem.status,
        jobScheduleInfo: jobInfo,
      };

      return schedules.length > 0
        ? schedules.map(schedule => ({
            ...baseData,
            _id: `${scheduleItem._id}_${schedule.startDateTime || schedule.startTime || 'default'}`,
            schedule,
          }))
        : [{...baseData, _id: scheduleItem._id, schedule: null}];
    });
  }, [jobSchedulesData]);

  // Reusable search filter function
  const matchesSearch = useCallback((item, searchText) => {
    if (!searchText?.trim() || !item) return true;
    const rawSearch = searchText.trim();
    const searchNum = Number(rawSearch);
    const isNumeric = !Number.isNaN(searchNum);
    const jobInfo = item.jobScheduleInfo || item;
    const siteAddress = jobInfo?.siteAddress?.address?.address || '';
    const jobName = jobInfo?.name || item.name || '';
    if (isNumeric) {
      const poList = Array.isArray(jobInfo?.purchaseOrderInfo) ? jobInfo.purchaseOrderInfo : [];
      const lastPO = poList[poList.length - 1];
      const poNum = Number(lastPO?.externalVendorOrderId);
      if (!Number.isNaN(poNum) && poNum.toString().includes(searchNum.toString())) return true;
      return (siteAddress.match(/\d+/g) || []).some(num => num.includes(searchNum.toString()));
    }
    const searchLower = rawSearch?.toLowerCase();
    return jobName?.toLowerCase()?.includes(searchLower) || siteAddress?.toLowerCase()?.includes(searchLower);
  }, []);

  const debouncedSearch = useMemo(() => debounce(text => handleSearchInput(text), 800), [handleSearchInput]);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const handleSearchChange = useCallback(
    text => {
      setSearchText(text);
      debouncedSearch(text);
    },
    [debouncedSearch],
  );

  // Handle network changes
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const isNowOffline = !state.isConnected;
      setIsOffline(isNowOffline);
      if (state.isConnected) {
        setShowLoading(true);
        refetch().finally(() => setShowLoading(false));
      }
    });
    return unsubscribe;
  }, [refetch, isDateFilterActive, dateKey, selectedFilter]);

  // Fetch user ID and location
  useEffect(() => {
    const fetchUserId = async () => {
      const id = await AsyncStorage.getItem('userId');
      if (id) setUserId(id);
    };
    fetchUserId();
    fetchUserLocation();
  }, [fetchUserLocation]);

  const handleFilterSelect = useCallback(
    async filter => {
      setSelectedFilter(filter);
      const isDateFilter = ['Today', 'Tomorrow', 'Select a Date'].includes(filter);

      if (filter === 'Today') {
        setSelectedDate(getTodayDateKey());
      } else if (filter === 'Tomorrow') {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        setSelectedDate(getLocalDateKey(d));
      }
    },
    [selectedDate]
  );

  // Pull-to-refresh
  const onRefresh = useCallback(() => {
    if (isOffline) return;
    setRefreshing(true);
    refetch().finally(() => setRefreshing(false));
  }, [isOffline, refetch]);

  // Timeout handler to show error
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (loading) {
        setShowLoading(false);
        toast.show('Request timed out. Please refresh.', {type: 'danger'});
      }
    }, 10000);
    return () => clearTimeout(timeout);
  }, [loading]);

  useFocusEffect(
    useCallback(() => {
      setShowLoading(true);
      if (isOffline) {
        setShowLoading(false);
      } else {
        refetch().finally(() => setShowLoading(false));
      }
    }, [selectedFilter, isOffline, refetch]),
  );

  const handleFilterSubmit = useCallback(async () => {
    setShowLoading(true);
    const result = await handleFilterSubmission(selectedDistance);
    setShowLoading(false);
    if (result.success) setFilterVisibility(false);
  }, [selectedDistance, handleFilterSubmission]);

  const handleClearDistanceFilter = useCallback(() => {
    setShowLoading(true);
    clearDistanceFilter().finally(() => {
      setShowLoading(false);
      setSelectedDistance(5);
      setFilterVisibility(false);
    });
  }, [clearDistanceFilter]);

  // Filter jobs by search text
  const filteredJobs = useMemo(() => {
    if (isOffline && searchText?.trim()) {
      return jobs.filter(job => matchesSearch(job, searchText));
    }
    return jobs;
  }, [jobs, isOffline, searchText]);


  const dataToShow = useMemo(() => {
    if (isDateFilterActive) {
      if (isOffline && searchText?.trim()) {
        return transformedScheduleData.filter(item => matchesSearch(item, searchText));
      }
      return transformedScheduleData;
    }

    return filteredJobs;
  }, [isDateFilterActive, transformedScheduleData, filteredJobs, isOffline, searchText, matchesSearch]);

  // Unified render function for both schedule and regular jobs
  const renderItem = useCallback(
    ({item}) => {
      const jobId = item?.jobId || item?._id;
      const jobData = isDateFilterActive
        ? {
            jobId,
            name: item?.name || item?.jobScheduleInfo?.name,
            dueDate: item?.dueDate || item?.jobScheduleInfo?.dueDate,
            stage: item?.stage || item?.jobScheduleInfo?.stage,
            siteAddress: item?.siteAddress || item?.jobScheduleInfo?.siteAddress,
            status: item?.status,
            ...item?.jobScheduleInfo,
          }
        : item;

      const CardComponent = isCardView ? (
        <TouchableOpacity onPress={() => navigation.navigate('JobDetails', {jobId})}>
          <JobCardView data={jobData} schedule={item?.schedule} jobStageData={item?.stage} />
        </TouchableOpacity>
      ) : (
        <JobCard item={jobData} navigation={navigation} userId={userId} />
      );

      return CardComponent;
    },
    [isCardView, navigation, userId, isDateFilterActive]
  );

  const keyExtractor = useCallback(item => item?._id || String(item?.jobId), []);

  const handleAssignmentFilter = useCallback(
    filter => {
      setSelectedAssignmentFilter(filter);
      setShowLoading(true);
      refetch().finally(() => setShowLoading(false));
      setFilterVisibility(false);
    },
    [refetch]
  );

  const showInspectorFilterData = useCallback(
    () => (
      <>
        <DropDownMenu
          options={parentOptions}
          value={`${selectedDistance} km`}
          onChange={setSelectedDistance}
          placeholder="Sort by distance"
        />
        <View style={styles.btnMain}>
          <Button mode="contained" style={styles.clearBtnInspector} labelStyle={theme.fonts.ttCommonsProSemiBoldNormal} onPress={handleFilterSubmit} compact>
            Apply
          </Button>
          <Button
            mode="text"
            style={styles.clearBtnInspector}
            labelStyle={[theme.fonts.ttCommonsProSemiBoldNormal, {color: theme.dark ? theme.colors.whiteColor : theme.colors.whiteColor}]}
            onPress={() => {
              setSelectedDistance(5);
              handleClearDistanceFilter();
            }}
            compact>
            Clear
          </Button>
        </View>
      </>
    ),
    [selectedDistance, handleFilterSubmit, handleClearDistanceFilter, styles, theme]
  );

  const showAdminFilterData = useCallback(
    () => (
      <View>
        {['assigned', 'unassigned'].map(filter => (
          <React.Fragment key={filter}>
            <TouchableOpacity style={styles.btnWrap} onPress={() => handleAssignmentFilter(filter)}>
              <Text
                style={{
                  ...theme.fonts.ttCommonsProMediumLarge,
                  color: selectedAssignmentFilter === filter ? theme.colors.primary : theme.dark ? theme.colors.whiteColor : theme.colors.blackColor,
                }}>
                {translations?.[filter === 'assigned' ? 'assignedInspector' : 'unassignedInspector']}
              </Text>
            </TouchableOpacity>
            {filter === 'assigned' && <Divider />}
          </React.Fragment>
        ))}
        <Button
          mode="contained"
          style={styles.clearBtn}
          labelStyle={[theme.fonts.ttCommonsProSemiBoldNormal, {color: theme.dark ? theme.colors.whiteColor : theme.colors.whiteColor}]}
          onPress={() => handleAssignmentFilter(null)}
          compact>
          Clear
        </Button>
      </View>
    ),
    [selectedAssignmentFilter, handleAssignmentFilter, styles, theme, translations]
  );

  return (
    <SafeAreaView style={flex1}>
      <View style={flex1}>
        <StatusBar barStyle={'dark-content'} backgroundColor={theme.colors.whiteColor} />

        <LogoHeader
          navigation={navigation}
          showShadow
          showFilter={isInspector || isAdmin}
          callback={() => setFilterVisibility(prev => !prev)}
          isFilterVisible={isFilterVisible}
          userId={userId}>
          {isInspector ? showInspectorFilterData() : showAdminFilterData()}
        </LogoHeader>

        <View style={containerMain}>
          {!isFilterApplied && (
            <View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={filterContainer}>
                {(isAdmin ? adminFilter : filters).map((filter, index) => (
                  <TouchableOpacity
                    key={filter}
                    style={[filterButton, selectedFilter === filter ? activeFilter : inactiveFilter]}
                    onPress={() => handleFilterSelect(filter)}>
                    <Text style={selectedFilter === filter ? activeFilterText : inactiveFilterText}>{filter}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              {selectedFilter === 'Select a Date' && (
                <View style={styles.datePickerContainer}>
                  <CustomDatePicker
                    placeholder="Select a Date"
                    value={new Date(selectedDate)}
                    onChange={selectedDate => {
                      if (selectedDate) {
                        const d = selectedDate instanceof Date ? selectedDate : new Date(selectedDate);
                        const newDate = getLocalDateKey(d);
                        setSelectedDate(newDate);
                      }
                    }}
                    minimumDate={new Date(2000, 0, 1)}
                  />
                </View>
              )}
            </View>
          )}

          <View>
            {(isCustomer || isCompanyCustomer) && (
              <TextInput
                placeholder="Search by PO Number, Job Name, or Address"
                value={searchText}
                onChangeText={handleSearchChange}
                mode="outlined"
                placeholderTextColor={theme.colors.gray1}
                outlineColor={theme.colors.gray1}
                activeOutlineColor={theme.colors.gray1}
                left={<TextInput.Icon icon={SearchIcon} style={{backgroundColor: 'transparent'}} />}
                style={styles.searchField}
              />
            )}
            <View style={[styles.flexBox, {marginVertical: 10}]}>
              <Text style={header}>{translations?.titleJobScreen}</Text>
              <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
                <RefreshIconButton
                  onPress={onRefresh}
                  refreshing={refreshing || loading}
                  size={23}
                  tintColor={theme.dark ? theme.colors.whiteColor : theme.colors.primary}
                />
                <TouchableOpacity onPress={() => setIsCardView(prev => !prev)}>
                  <Icon
                    source={isCardView ? 'view-grid' : 'format-list-bulleted'}
                    size={24}
                    color={theme.dark ? theme.colors.whiteColor : theme?.colors?.primary}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {loading || showLoading ? (
            <FlatList
              contentContainerStyle={styles.flatListContent}
              data={[1, 2, 3, 4, 5]}
              keyExtractor={(_, index) => `skeleton-${index}`}
              renderItem={() => (isCardView ? <JobCardViewSkeleton /> : <JobCardSkeleton />)}
              initialNumToRender={5}
              maxToRenderPerBatch={5}
              windowSize={5}
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}
            />
          ) : dataToShow.length === 0 ? (
            <NotFound isCustomer={isCustomer} navigation={navigation} />
          ) : (
            <FlatList
              data={dataToShow}
              keyExtractor={keyExtractor}
              renderItem={renderItem}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}
              onEndReachedThreshold={0.5}
              onEndReached={!isOffline && !isDateFilterActive && loadMoreJobs}
              initialNumToRender={10}
              maxToRenderPerBatch={10}
              ListFooterComponent={isFetchingMore && !isDateFilterActive ? <LoadingScreen /> : null}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

export default Home;
