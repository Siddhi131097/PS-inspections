import React, {useState, useMemo, useCallback, useEffect, useLayoutEffect, useRef} from 'react';
import debounce from 'lodash.debounce';
import {SafeAreaView, View, FlatList, TouchableOpacity, Text, StatusBar, Animated} from 'react-native';
import {useSelector} from 'react-redux';
import {useToast} from 'react-native-toast-notifications';
import {mainStyle} from './styles.js';
import useThemedStyles from '../../shared/utils/theme/useThemedStyles.js';
import {toDateKey} from '../../shared/utils/helper/function.js';
import JobsMapView from '../create-job-step-2/components/JobsMapView.js';
import LogoHeader from '../../shared/commonComponents/logoHeader/index.js';
import NotFound from '../home/subComponent/NoDataPage.js';
import DropDownMenu from '../../shared/commonComponents/dropDownMenu/index.js';
import JobCardView from '../create-job-step-2/components/JobCardView/index.js';
import CalendarIcon from '../../assets/SVG/CalendarIcon.js';
import MarkerIcon from '../../assets/SVG/MarkerIcon.js';
import JobsDayCalendar from '../create-job-step-2/components/JobCalendarView/index.js';
import JobCard from '../home/components/JobCard.js';
import {useTheme, Icon, TextInput} from 'react-native-paper';
import SearchIcon from '../../assets/SVG/SearchIcon.js';
import CustomDatePicker from '../../shared/commonComponents/customDatePicker';
import RefreshIconButton from '../../shared/commonComponents/refreshIconButton';
import JobCardViewSkeleton from '../create-job-step-2/components/JobCalendarView/skeletonLoader/JobCardViewSkeleton.js';
import JobCardSkeleton from '../home/components/JobCardSkeleton.js';
import useIsOffline from '../../shared/hooks/useIsOffline.js';
import useManualOfflineMode from '../../shared/hooks/useManualOfflineMode.js';
import {useInspectorJobsData} from './hooks/useInspectorJobsData.js';
import OfflineModeToggle from '../../shared/commonComponents/offlineModeToggle/index.js';
import { syncOfflineUpdates } from '../../shared/utils/helper/startNetworkListener.js';
import { getLocalDateKey } from '../home/index.js';

// Helper functions
 export const getTodayDateKey = () => {
   const d = new Date();
   const year = d.getFullYear();
   const month = String(d.getMonth() + 1).padStart(2, '0');
   const day = String(d.getDate()).padStart(2, '0');
   return `${year}-${month}-${day}`;
 };
const isJobObject = (item) => item?._id && !Array.isArray(item.schedules);
const isDateFilter = (filter) => ['Today', 'Tomorrow', 'Select a Calendar Date'].includes(filter);

const TABS = [
  {value: 'calendar', label: 'Calendar', Icon: CalendarIcon},
  {value: 'list', label: 'List', paperSource: 'format-list-bulleted'},
  {value: 'map', label: 'Map', Icon: MarkerIcon},
];

const parentOptions = ['Today', 'Tomorrow', 'Progress', 'Pending', 'Completed', 'Select a Calendar Date', 'All Jobs'];

export default function InspectorHome({navigation}) {
  const [isFilterVisible, setFilterVisibility] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('Today');
  const [selectedView, setSelectedView] = useState('calendar'); // default to calendar
  const [isCardView, setIsCardView] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText, setDebouncedSearchText] = useState('');

  const [showCounts, setShowCounts] = useState(true);
  const countsOpacity = useRef(new Animated.Value(1)).current;
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(todayKey);
  const [calendarSelectedDate, setCalendarSelectedDate] = useState(todayKey);
  const [refreshing, setRefreshing] = useState(false);
  const { isManualOffline } = useManualOfflineMode(); // Now from Redux - automatically triggers re-render
  const isOffline = useIsOffline(isManualOffline); // Pass manual offline mode to useIsOffline
  const hasSyncedRef = useRef(false);
  const prevManualOfflineRef = useRef(isManualOffline);
  const prevIsOfflineRef = useRef(isOffline);

  // Force "Today" filter whenever we're offline (handles all cases: manual toggle, network offline, etc.)
  // Use useLayoutEffect for synchronous update before paint
  useLayoutEffect(() => {
    if (isOffline && selectedFilter !== 'Today') {
      // Update state immediately and synchronously
      setSelectedFilter('Today');
      setCalendarSelectedDate(todayKey);
      setSelectedCalendarDate(todayKey);
    }
    
    // Update previous value for transition detection
    prevIsOfflineRef.current = isOffline;
  }, [isOffline, selectedFilter, todayKey]);
  
  // Additional safeguard: Ensure filter is "Today" when offline (runs on every render check)
  const effectiveFilter = useMemo(() => {
    // When offline, always use "Today" filter regardless of selectedFilter state
    if (isOffline) {
      return 'Today';
    }
    return selectedFilter;
  }, [isOffline, selectedFilter]);

  // Handle data refresh when going back online (Redux state change automatically triggers re-render)
  useEffect(() => {
    // When switching from offline to online, refresh data
    const wasOffline = prevManualOfflineRef.current;
    const isNowOnline = !isManualOffline && !isOffline;
    
    if (wasOffline && isNowOnline) {
      // Small delay to ensure state has updated
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (!isOffline) {
            if (selectedView === 'calendar') {
              refetchMonthSchedules();
              refetchSchedules();
            } else if (isDateFilter(selectedFilter)) {
              refetchSchedules();
            } else {
              refetchJobs();
            }
          }
        }, 50);
      });
    }
    
    // Update previous value
    prevManualOfflineRef.current = isManualOffline;
  }, [isManualOffline, isOffline,  selectedView, selectedFilter, refetchJobs, refetchSchedules, refetchMonthSchedules]);

  // Sync offline updates when manual offline mode is disabled (going back online)
  useEffect(() => {
    // Only sync when transitioning from offline to online (manual offline mode disabled)
    const wasOffline = prevManualOfflineRef.current;
    const isNowOnline = !isManualOffline && !isOffline;
    
    if (wasOffline && isNowOnline && !hasSyncedRef.current) {
      // User just turned off manual offline mode and has internet
      hasSyncedRef.current = true;
      if (typeof syncOfflineUpdates === 'function') {
        syncOfflineUpdates().catch(err => {
          console.error('[InspectorHome] Error syncing offline updates:', err);
          hasSyncedRef.current = false; // Reset on error so it can retry
        });
      } else {
        console.warn('[InspectorHome] syncOfflineUpdates is not available');
        hasSyncedRef.current = false;
      }
    }
    
    // Reset sync flag when going back offline
    if (isManualOffline || isOffline) {
      hasSyncedRef.current = false;
    }
    
    // Update previous value
    prevManualOfflineRef.current = isManualOffline;
  }, [isManualOffline, isOffline, selectedView, selectedFilter, refetchJobs, refetchSchedules, refetchMonthSchedules]);
  
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const userDetails = useSelector(state => state.users.userDetails);

  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const translations = rawTranslations[appLanguage];

  const styles = useThemedStyles(mainStyle);
  const theme = useTheme();
  const toast = useToast();

  // Use WatermelonDB hook for data management
  const {
    jobs: rawJobs,
    schedules: rawSchedules,
    datesWithJobs,
    loading: loadingData,
    loadingMonthSchedules,
    error,
    refetchJobs,
    refetchSchedules,
    refetchMonthSchedules,
    isInitialLoad,
    setIsInitialLoad,
    hasMore,
    isFetchingMore,
    loadMoreJobs,
    jobsCountInfo,
    scheduleCountInfo,
    handleSearchInput
  } = useInspectorJobsData({
    selectedFilter: effectiveFilter, // Use effectiveFilter which forces "Today" when offline
    selectedView,
    calendarSelectedDate,
    userDetails,
    debouncedSearchText,
    isManualOffline, // Pass manual offline mode to hook (from Redux - triggers re-render automatically)
    selectedCalendarDate
  });

  // Debounce search input for API calls
  const debouncedSearch = useMemo(() => debounce(text => {
    handleSearchInput(text);
    setDebouncedSearchText(text);
  }, 800), [handleSearchInput]);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  // Handle search text change
  const handleSearchChange = useCallback((text) => {
    setSearchText(text);
    // Call API with debounce (will also update debouncedSearchText)
    debouncedSearch(text);
    
    // Clear search immediately if empty
    if (!text?.trim()) {
      setDebouncedSearchText('');
      handleSearchInput('');
    }
  }, [debouncedSearch, handleSearchInput]);

  // Process jobs - filter by selected filter
  const jobs = useMemo(() => {
    const jobsList = rawJobs ?? [];
    // When offline, always filter for "Today" regardless of selectedFilter
    const filterToUse = isOffline ? 'Today' : effectiveFilter;
    
    if (filterToUse === 'All Jobs') {
      return jobsList.filter(job => job?.stage !== 'Archived');
    }
    return jobsList;
  }, [rawJobs, effectiveFilter, isOffline]);

  const sanitizedJobs = useMemo(
    () => (Array.isArray(jobs) ? jobs.filter(job => job && job._id) : []),
    [jobs],
  );

  // Process schedules
  const jobSchedules = useMemo(() => {
    return rawSchedules ?? [];
  }, [rawSchedules]);

  const sanitizedJobSchedules = useMemo(
    () => (Array.isArray(jobSchedules) ? jobSchedules.filter(schedule => schedule && schedule.jobId) : []),
    [jobSchedules],
  );

  // Filter jobSchedules by selected calendar date (calendar view only)
  const filteredJobSchedules = useMemo(() => {
    if (selectedView !== 'calendar') return sanitizedJobSchedules;

    if (!isDateFilter(effectiveFilter)) {
      return sanitizedJobSchedules;
    }

    const filtered = [];
    for (const jobSchedule of sanitizedJobSchedules) {
      for (const block of jobSchedule?.schedules || []) {
        const blockDate = toDateKey(block.startDate || block.startDateTime);
        if (blockDate === calendarSelectedDate) {
          filtered.push({...jobSchedule, filteredSchedules: [block]});
          break;
        }
      }
    }
    return filtered;
  }, [sanitizedJobSchedules, effectiveFilter, calendarSelectedDate, selectedView]);

  const handleViewChange = useCallback(
    async value => {
      setSelectedView(value);
      if (isInitialLoad) {
        setIsInitialLoad(false);
      }
      if (isOffline) {
        return;
      }

      if (value === 'calendar') {
        // Calendar view needs both month schedules (dots) and selected date schedules
        await Promise.all([refetchMonthSchedules(), refetchSchedules()]);
        return;
      }

      // List/map views: fetch schedules when date filter is active, otherwise jobs
      if (isDateFilter(effectiveFilter)) {
        await refetchSchedules();
      } else {
        refetchJobs();
      }
    },
    [isOffline, refetchJobs, refetchSchedules, refetchMonthSchedules, isInitialLoad, setIsInitialLoad, effectiveFilter],
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      if (!isOffline) {
        if (selectedView === 'calendar') {
          await Promise.all([refetchMonthSchedules(), refetchSchedules()]);
        } else if (isDateFilter(effectiveFilter)) {
          await refetchSchedules();
        } else {
          await refetchJobs();
        }
      }
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  }, [isOffline, selectedView, refetchJobs, refetchSchedules, refetchMonthSchedules]);

  // Handle filter change with refresh functionality
  const handleFilterChange = useCallback(
    async value => {
      // Restrict filter changes when offline (manual OR network) - only allow "Today" filter
      if (isOffline && value !== 'Today') {
        toast.show('You\'re currently offline. Only Today\'s jobs are available offline.', {
          type: 'warning',
          duration: 3000,
        });
        // Force switch to "Today" if user tries to change filter while offline
        setSelectedFilter('Today');
        setCalendarSelectedDate(todayKey);
        setSelectedCalendarDate(todayKey);
        return; // Prevent filter change
      }

      setSelectedFilter(value);

      // Close filter only if not "Select a Calendar Date" (keep it open for date selection)
      if (value !== 'Select a Calendar Date') {
        setFilterVisibility(false);
      }
    },
    [isOffline, toast, todayKey],
  );

  const handleCalendarDateChange = useCallback(
    date => {
      setCalendarSelectedDate(date);
    },
    [],
  );

  // Handle month change in calendar (for fetching dates with jobs)
  const handleCalendarMonthChange = useCallback(month => {
    setCurrentMonth(month);
  }, []);

  // Sync calendar date when filter changes to "Select a Calendar Date", "Today", or "Tomorrow"
  useEffect(() => {
    if (effectiveFilter === 'Select a Calendar Date') {
      // When "Select a Calendar Date" is chosen, sync calendar to the selected date
      setCalendarSelectedDate(selectedCalendarDate);
    } else if (effectiveFilter === 'Today') {
      const today = getTodayDateKey();
      setSelectedCalendarDate(today);
      setCalendarSelectedDate(today);
    } else if (effectiveFilter === 'Tomorrow') {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowDateKey = getLocalDateKey(tomorrow);
      setSelectedCalendarDate(tomorrowDateKey);
      setCalendarSelectedDate(tomorrowDateKey);
    }
  }, [effectiveFilter, selectedCalendarDate]);

  // When using date filters in list/map views, refetch schedules if the selected date changes (online only)
  useEffect(() => {
    if (!isOffline && isDateFilter(effectiveFilter) && (selectedView === 'list' || selectedView === 'map')) {
      refetchSchedules();
    }
  }, [calendarSelectedDate, isOffline, effectiveFilter, selectedView, refetchSchedules]);

  const filteredJobs = useMemo(() => {
    let filtered = sanitizedJobs;

    if (searchText && isOffline) {
      const lower = searchText?.toLowerCase();
      filtered = filtered?.filter(job => {
        // Search in job name
        const jobName = String(job?.jobName || job?.name || job?.title || '')?.toLowerCase();
        
        // Search in site address
        const siteAddress = String(
          job?.siteAddress?.address?.address || 
          job?.siteAddress?.address || 
          ''
        )?.toLowerCase();
        
        // Search in work order number
        const workOrderNo = String(job?.contractorJobInfo?.[job?.contractorJobInfo?.length - 1]?.externalContractorJobId || '')?.toLowerCase();
        
        // Return true if search text matches any of these fields
        return jobName?.includes(lower) || 
               siteAddress?.includes(lower) || 
               workOrderNo?.includes(lower);
      });
    }
    
    return filtered;
  }, [sanitizedJobs, searchText, isOffline]);

  const displayJobs = useMemo(() => filteredJobs, [filteredJobs]);
  const displaySchedules = useMemo(() => 
    filteredJobSchedules.length > 0 ? filteredJobSchedules : sanitizedJobSchedules,
    [filteredJobSchedules, sanitizedJobSchedules]
  );

  const renderListItem = useCallback(
    ({item}) => {
      return isCardView ? (
        <TouchableOpacity onPress={() => navigation.navigate('JobDetails', {jobId: item?._id})}>
          <JobCardView data={item} />
        </TouchableOpacity>
      ) : (
        <JobCard item={item} navigation={navigation} userId={userDetails?._id} />
      );
    },
    [isCardView, navigation, userDetails?._id],
  );

  const keyExtractor = useCallback((item, index) => item?._id ?? String(index), []);

  // Common FlatList props
  const commonFlatListProps = useMemo(
    () => ({
      style: {padding: 7},
      contentContainerStyle: styles.flatListContent,
    }),
    [styles.flatListContent],
  );

  const calendarContent = useMemo(
    () => (
      <JobsDayCalendar
        navigation={navigation}
        jobSchedules={displaySchedules}
        selectedDate={calendarSelectedDate}
        onDateChange={handleCalendarDateChange}
        onMonthChange={handleCalendarMonthChange}
        datesWithJobs={datesWithJobs}
        loader={loadingMonthSchedules || loadingData}
        onRefresh={handleRefresh}
        refreshing={refreshing}
        shouldShowOfflineMessage={shouldShowOfflineMessage}
      />
    ),
    [
      displaySchedules,
      calendarSelectedDate,
      handleCalendarDateChange,
      handleCalendarMonthChange,
      datesWithJobs,
      loadingMonthSchedules,
      loadingData,
      handleRefresh,
      refreshing,
      shouldShowOfflineMessage
    ],
  );

  const showInspectorFilterData = () => {
    return (
      <>
        {/* Use effectiveFilter to show "Today" when offline */}
        <DropDownMenu
          options={parentOptions}
          value={`${effectiveFilter}`}
          onChange={handleFilterChange}
          placeholder="Sort by status"
        />
        {effectiveFilter === 'Select a Calendar Date' && (
          <View style={{marginTop: 10}}>
            <CustomDatePicker
              placeholder="Select Date"
              value={new Date(selectedCalendarDate)}
              onChange={selectedDate => {
                if (selectedDate) {
                  const newDate = getLocalDateKey(selectedDate);
                  setSelectedCalendarDate(newDate);
                  setCalendarSelectedDate(newDate); // Immediately update calendar to show selected date
                }
              }}
              minimumDate={new Date(2000, 0, 1)}
            />
          </View>
        )}
      </>
    );
  };

  // Check if should show offline mode message
  // Show message when offline (either manual or network) and not viewing today's jobs
  const shouldShowOfflineMessage = useMemo(() => {
    if (!isOffline) return false; // Show message when offline (manual OR network)
    
    // For calendar view, show message if selected date is not today
    if (selectedView === 'calendar') {
      return calendarSelectedDate !== todayKey;
    }
    
    // For list and map views, show message if effective filter is not "Today"
    // Use effectiveFilter to ensure we check the actual filter being used (which is "Today" when offline)
    if (selectedView === 'list' || selectedView === 'map') {
      return effectiveFilter !== 'Today';
    }
    
    return false;
  }, [isOffline, selectedView, effectiveFilter, calendarSelectedDate, todayKey]);

  // Offline mode message component
  const OfflineModeMessage = useMemo(() => (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 }}>
      <Text style={{ fontSize: 16, color: theme.colors.text, textAlign: 'center', marginBottom: 8, ...theme.fonts.ttCommonsProSemiBoldMedium }}>
        You're currently in Offline Mode
      </Text>
      <Text style={{ fontSize: 14, color: theme.colors.gray1, textAlign: 'center', ...theme.fonts.ttCommonsProLightSmall }}>
        Latest job data will be available once you're back online.
      </Text>
    </View>
  ), [theme]);
  // Render main content based on view state
  const renderMainContent = () => {
    const showSkeleton = loadingData && !isOffline && selectedView === 'list';
    const showError = error || ((!displayJobs || displayJobs.length === 0) && selectedView !== 'calendar');

    if (showSkeleton) {
      return (
        <FlatList
          {...commonFlatListProps}
          data={[1, 2, 3, 4, 5]}
          keyExtractor={(_, index) => `skeleton-${index}`}
          renderItem={() => (isCardView ? <JobCardViewSkeleton /> : <JobCardSkeleton />)}
          initialNumToRender={5}
          maxToRenderPerBatch={5}
          windowSize={5}
        />
      );
    }

    if (showError) {
      return <NotFound ownText={translations?.noJobsAssignedYet} />;
    }

    if (selectedView === 'map') {
      // Show offline message if applicable, otherwise show map
      if (shouldShowOfflineMessage) {
        return OfflineModeMessage;
      }
      return <JobsMapView jobs={displayJobs} navigation={navigation} onRefresh={handleRefresh} refreshing={refreshing} />;
    }

    if (selectedView === 'list') {
      return (
        <FlatList
          {...commonFlatListProps}
          data={displayJobs}
          keyExtractor={keyExtractor}
          renderItem={renderListItem}
          extraData={isCardView}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={5}
          ListEmptyComponent={
            shouldShowOfflineMessage 
              ? OfflineModeMessage 
              : <NotFound ownText={translations?.noJobsAssignedYet} />
          }
          onEndReached={loadMoreJobs}
          onEndReachedThreshold={0.5}
          ListFooterComponent={isFetchingMore ? <JobCardSkeleton /> : null}
        />
      );
    }

    if (selectedView === 'calendar') {
      return calendarContent;
    }
  };

  // const shouldShowCounts = useMemo(() => {
  //   const jobsTotal = jobsCountInfo?.total ?? 0;
  //   const jobsFetched = jobsCountInfo?.fetched ?? 0;
  //   const jobsInProgress = jobsTotal === 0 || jobsFetched < jobsTotal;

  //   const schedulesRelevant = selectedView === 'calendar' || isDateFilter(effectiveFilter);
  //   const scheduleTotal = scheduleCountInfo?.total ?? 0;
  //   const scheduleFetched = scheduleCountInfo?.fetched ?? 0;
  //   const schedulesInProgress = schedulesRelevant && (scheduleTotal === 0 || scheduleFetched < scheduleTotal);

  //   return jobsInProgress || schedulesInProgress;
  // }, [jobsCountInfo, scheduleCountInfo, selectedView, effectiveFilter]);

  // useEffect(() => {
  //   if (shouldShowCounts) {
  //     setShowCounts(true);
  //     Animated.timing(countsOpacity, {
  //       toValue: 1,
  //       duration: 200,
  //       useNativeDriver: true,
  //     }).start();
  //   } else if (showCounts) {
  //     Animated.timing(countsOpacity, {
  //       toValue: 0,
  //       duration: 200,
  //       useNativeDriver: true,
  //     }).start(() => setShowCounts(false));
  //   }
  // }, [shouldShowCounts, countsOpacity, showCounts]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={'dark-content'} backgroundColor={theme.colors.whiteColor} />
      <LogoHeader
        navigation={navigation}
        showFilter={true}
        callback={() => setFilterVisibility(prev => !prev)}
        isFilterVisible={isFilterVisible}>
        {showInspectorFilterData()}
      </LogoHeader>

      {/* {showCounts && (
        <Animated.View
          style={[
            styles.dataCountsRow,
            {
              opacity: countsOpacity,
              backgroundColor: theme.colors.success ?? '#10B981',
            },
          ]}>
          <Text style={styles.dataCountText}>
            {(translations?.jobsLabel ?? 'Jobs') + ': '}
            {jobsCountInfo?.fetched ?? 0}
            {jobsCountInfo?.total ? ` / ${jobsCountInfo.total}` : ''}
          </Text>
          {(selectedView === 'calendar' || isDateFilter(effectiveFilter)) && (
            <Text style={styles.dataCountText}>
              {(translations?.schedulesLabel ?? 'Schedules') + ': '}
              {scheduleCountInfo?.fetched ?? 0}
              {scheduleCountInfo?.total ? ` / ${scheduleCountInfo.total}` : ''}
            </Text>
          )}
        </Animated.View>
      )} */}
      
      {/* Offline Mode Toggle - Only for inspectors */}
      <OfflineModeToggle />

      {/* Segmented control: Calendar | List | Map */}
      <View style={styles.segmentedControlContainer}>
        {TABS.map(tab => {
          const isActive = selectedView === tab.value;
          const isPaper = !!tab.paperSource;
          const ActiveIcon = tab.Icon;
          return (
            <TouchableOpacity
              key={tab.value}
              onPress={() => handleViewChange(tab.value)}
              style={[styles.tabButton, isActive ? styles.tabButtonActive : styles.tabButtonInactive]}
              activeOpacity={0.8}>
              <View style={styles.tabContent}>
                {isPaper ? (
                  <Icon
                    source={tab.paperSource}
                    size={22}
                    color={
                      isActive ? theme.colors.primary : theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
                    }
                  />
                ) : (
                  <ActiveIcon
                    color={
                      isActive ? theme.colors.primary : theme.dark ? theme.colors.whiteColor : theme.colors.blackColor
                    }
                  />
                )}
                <Text style={[styles.tabText, isActive ? styles.tabTextActive : styles.tabTextInactive]}>
                  {tab.label}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* List controls */}
      {selectedView === 'list' && (
        <View style={styles.listControlsContainer}>
          <View style={styles.searchContainer}>
            <TextInput
              placeholder="Search by WO Number, Job Name, or Address"
              value={searchText}
              onChangeText={handleSearchChange}
              mode="outlined"
              placeholderTextColor={theme.colors.gray1}
              outlineColor={theme.colors.gray1}
              activeOutlineColor={theme.colors.gray1}
              contentStyle={styles.inputSearchText}
              left={<TextInput.Icon icon={SearchIcon} style={{backgroundColor: 'transparent'}} />}
              style={styles.searchInput}
            />
          </View>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>{translations?.titleJobScreen}</Text>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 12}}>
              <RefreshIconButton
                onPress={handleRefresh}
                refreshing={refreshing || loadingData}
                size={23}
                tintColor={theme.dark ? theme.colors.whiteColor : theme.colors.primary}
              />
              <TouchableOpacity onPress={() => setIsCardView(prev => !prev)} activeOpacity={0.8}>
                <Icon
                  source={isCardView ? 'view-grid' : 'format-list-bulleted'}
                  size={24}
                  color={theme.dark ? theme.colors.whiteColor : theme.colors.primary}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Outlet View */}
      <View style={styles.mapWrapper}>
        {renderMainContent()}

        {/* Refresh Icon for Calendar View */}
        {selectedView === 'calendar' && (
          <RefreshIconButton
            onPress={handleRefresh}
            refreshing={refreshing || loadingData}
            size={24}
            tintColor={theme.colors.whiteColor}
            containerStyle={{
              position: 'absolute',
              bottom: 20,
              right: 20,
              backgroundColor: theme.colors.primary,
              borderRadius: 25,
              width: 50,
              height: 50,
              justifyContent: 'center',
              alignItems: 'center',
              shadowColor: '#000',
              shadowOffset: {width: 0, height: 2},
              shadowOpacity: 0.25,
              shadowRadius: 3.84,
              elevation: 5,
            }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
