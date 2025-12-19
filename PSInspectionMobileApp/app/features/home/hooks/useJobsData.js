import {useCallback, useEffect, useState, useRef, useMemo} from 'react';
import {useQuery} from '@apollo/client';
import {useToast} from 'react-native-toast-notifications';
import {useSelector} from 'react-redux';

import AllGraphqlConstant from '../../../shared/graphQl/allGraphQlConstants';
import {useFilterDataMutation, useFilterJobsMutation} from '../../../shared/api/authServices';
import {capitalizeFirstLetter, getDateRange, toDateKey} from '../../../shared/utils/helper/function';
import Client from '../../../shared/graphQl/apolloClient';
import {getCurrentLocation, requestLocationPermission} from '../../../shared/utils/helper/permissions';
import {useJobs} from '../../../shared/database/hooks/useJobs';
import {useSchedules} from '../../../shared/database/hooks/useSchedules';
import {jobsToGraphQL, schedulesToGraphQL} from '../../../shared/database/utils/modelToGraphQL';
import {upsertJobsFromGraphQL} from '../../../shared/database/services/jobService';
import {upsertSchedulesFromGraphQL} from '../../../shared/database/services/scheduleService';
import { getTodayDateKey } from '../../inspector-home-screen';
import { getLocalDateKey } from '..';
import { safeFirst } from '../../../shared/utils/helper/safeArrayAccess';

const PAGE_LIMIT = 10;
const JOBS_SEARCH_LIMIT = 50;
const STAGE_FILTERS = ['completed', 'pending', 'progress'];
const NO_MATCH_JOB_ID = '__NO_MATCH__';
const NO_MATCH_IDS = [NO_MATCH_JOB_ID];

export default function useJobsData({
  selectedFilter,
  selectedAssignmentFilter,
  isOffline,
  userId,
  companyCustomerId,
  isCustomer,
  isCompanyCustomer,
  isInspector,
  isAdmin,
  selectedDate,
}) {
  const toast = useToast();
  const userDetails = useSelector(state => state.users.userDetails);
  const [filterData] = useFilterDataMutation();
  const [filterJobsData] = useFilterJobsMutation();

  const [currentLocation, setCurrentLocation] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [isFilterApplied, setFilterApplied] = useState(false);
  const [jobListIds, setJobListIds] = useState(null);
  const [scheduleJobIds, setScheduleJobIds] = useState(null);
  const [apiPage, setApiPage] = useState(1);
  const isApiCallInProgressRef = useRef(false);
  const lastApiCallRef = useRef('');
  const isApiDriven = useMemo(() => !isAdmin && Array.isArray(jobListIds), [isAdmin, jobListIds]);

  // Offline data from WatermelonDB
  const dbJobs = useJobs({
    enabled: isOffline,
    ...(isInspector && userId ? {contractorId: userId} : {}),
    ...(isCustomer && userId ? {customerId: userId} : {}),
    ...(isCompanyCustomer && companyCustomerId ? {customerId: companyCustomerId} : {}),
  });

  // Customer data cache
  const customerCache = useRef({});
  const pendingRequests = useRef({});
  const latestSearchTextRef = useRef('');

  // Build query variables
  const getQueryVariables = useCallback(
    (skip = 0) => {
      // When REST API drives filters for non-admins, rely solely on idIn
      if (isApiDriven) {
        return {
          idIn: jobListIds,
        };
      }

      const baseVariables = {
        ...(!isDateFilter && {limit: PAGE_LIMIT}),
        skip,
        stageNin: ['deleted', 'Archived'],
        sort: {dueDate: 1},
        ...(isCustomer && !isCompanyCustomer && {customerId: userId}),
        ...(isCompanyCustomer && {customerId: companyCustomerId}),
        ...(isInspector && {
          contractorAssignmentInfo: {contractorId: userId},
        }),
        ...(isAdmin &&
          (selectedAssignmentFilter === 'assigned'
            ? {contractorAssignmentInfoCount: 1}
            : selectedAssignmentFilter === 'unassigned'
            ? {
                or: [{contractorAssignmentInfo_count: 0}, {contractorAssignmentInfo: null}],
              }
            : {})),
      };

      // For admin: apply stage filters directly in GraphQL query
      if (isAdmin) {
        const normalizedFilter = (selectedFilter || '')?.toLowerCase();
        if (STAGE_FILTERS.includes(normalizedFilter)) {
          const stageValue = capitalizeFirstLetter(normalizedFilter === 'completed' ? 'complete' : normalizedFilter);
          baseVariables.stageIn = [stageValue];
        }
      }

      return baseVariables;
    },
    [
      isApiDriven,
      jobListIds,
      isDateFilter,
      isCustomer,
      isCompanyCustomer,
      isInspector,
      isAdmin,
      userId,
      companyCustomerId,
      selectedAssignmentFilter,
      selectedFilter,
    ],
  );
  // Check if current filter is a date filter
  const isDateFilter = useMemo(() => {
    return selectedFilter === 'Select a Date' || selectedFilter === 'Today' || selectedFilter === 'Tomorrow';
  }, [selectedFilter]);

  // Get date key for date filters
  const dateKey = useMemo(() => {
    if (!isDateFilter) return null;

    if (selectedDate) {
      return selectedDate;
    }

    if (selectedFilter === 'Today') {
      return getTodayDateKey();
    }
    
    if (selectedFilter === 'Tomorrow') {
      const t = new Date();
      t.setDate(t.getDate() + 1);
      return getLocalDateKey(t); // use local day
    }

    return null;
  }, [isDateFilter, selectedDate, selectedFilter]);

  // Memoize date range to prevent new object creation on every render
  const dateRange = useMemo(() => {
    if (!isDateFilter || !dateKey) return null;
    return getDateRange(dateKey);
  }, [isDateFilter, dateKey]);

  const dbSchedules = useSchedules({
    enabled: isOffline && isDateFilter && Boolean(dateKey),
    statusIn: ['active', 'completed'],
    startDate: dateKey || undefined,
    endDate: dateKey || undefined,
  });

  useEffect(() => {
    if (!isDateFilter) {
      setScheduleJobIds(null);
    }
  }, [isDateFilter]);

  useEffect(() => {
    if (!dateKey) {
      setScheduleJobIds(null);
    }
  }, [dateKey]);

  // For admin: reset schedule job IDs when filter changes to get fresh data
  useEffect(() => {
    if (isAdmin && isDateFilter && dateKey) {
      setScheduleJobIds(null);
    }
  }, [isAdmin, selectedFilter, dateKey, isDateFilter]);

  // Schedule data query variables - MUST be memoized to prevent Apollo refetches
  const schedulesQueryVariables = useMemo(() => {
    const base = {
      statusIn: ['active', 'completed'],
    };

    if (isDateFilter && dateKey && dateRange) {
      const variables = {
        ...base,
        schedules: dateRange,
      };

      // For admin: job IDs will be set after jobs query completes
      // For non-admin: use job IDs from API
      if (Array.isArray(scheduleJobIds)) {
        variables.jobIdIn = scheduleJobIds;
      }

      return variables;
    }

    return base;
  }, [isDateFilter, dateKey, dateRange, scheduleJobIds]);

  const shouldSkipJobsQuery = useMemo(() => {
    // For admin: always run query (no API dependency)
    if (isAdmin) {
      return false;
    }
    // For non-admin: wait for API to provide job IDs
    return !Array.isArray(jobListIds);
  }, [jobListIds, isAdmin]);

  const shouldSkipSchedules = useMemo(() => {
    // For both admin and non-admin: wait for job IDs
    // Admin: job IDs come from GraphQL jobs query result
    // Non-admin: job IDs come from REST API
    return (
      !userDetails?._id ||
      isOffline ||
      !isDateFilter ||
      !dateKey ||
      !Array.isArray(scheduleJobIds)
    );
  }, [userDetails?._id, isOffline, isDateFilter, dateKey, scheduleJobIds]);

  // Main jobs query - always fetch for date filters to get job IDs
  const {loading, error, data, fetchMore, refetch} = useQuery(AllGraphqlConstant.GET_JOBS_WITH_FILTERS, {
    variables: getQueryVariables(0),
    fetchPolicy: 'network-only',
    skip: shouldSkipJobsQuery,
    onCompleted: async fetchedData => {
      const jobs = fetchedData?.alljobss?.jobss || [];
      if (jobs.length > 0) {
        try {
          await upsertJobsFromGraphQL(jobs);
        } catch (err) {
          console.error('Error saving jobs offline:', err);
        }
      }

      // For admin with date filters: extract job IDs from query result for schedule query
      if (isAdmin && isDateFilter && dateKey && jobs.length > 0) {
        const extractedJobIds = jobs.map(job => job._id).filter(Boolean);
        if (extractedJobIds.length > 0) {
          setScheduleJobIds(extractedJobIds);
        }
      }
    },
  });

  const {
    loading: loadingSchedules,
    data: schedulesData,
    refetch: fetchJobScheduleData,
  } = useQuery(AllGraphqlConstant.ALL_JOB_SCHEDULES_BY_DATE, {
    variables: schedulesQueryVariables,
    skip: shouldSkipSchedules,
    fetchPolicy: 'network-only',
    notifyOnNetworkStatusChange: false,
    onCompleted: async fetchedData => {
      const jobScheduless = fetchedData?.alljobScheduless?.jobScheduless || [];
      if (jobScheduless.length > 0) {
        try {
          await upsertSchedulesFromGraphQL(jobScheduless);
        } catch (err) {
          console.error('Error saving schedules offline:', err);
        }
      }
    },
  });

  // Get customer data
  const getCustomerData = useCallback(async customerId => {
    if (!customerId) return null;

    try {
      const {data} = await Client.query({
        query: AllGraphqlConstant.GET_USER_PROFILE,
        variables: {id: customerId},
        fetchPolicy: 'network-only',
      });
      const user = data?.getusers?.users;
      return Array.isArray(user) ? safeFirst(user) : user || null;
    } catch (error) {
      return null;
    }
  }, []);

  // Get cached customer data
  const getCachedCustomerData = useCallback(
    async customerId => {
      if (!customerId) return null;

      // Already cached
      if (Object.hasOwn(customerCache.current, customerId)) {
        return customerCache.current[customerId];
      }

      // If already fetching, wait for that promise
      if (pendingRequests.current[customerId]) {
        return pendingRequests.current[customerId];
      }

      // Fetch and cache
      const promise = getCustomerData(customerId).then(data => {
        customerCache.current[customerId] = data;
        delete pendingRequests.current[customerId];
        return data;
      });

      pendingRequests.current[customerId] = promise;
      return promise;
    },
    [getCustomerData],
  );

  // Fetch user location
  const fetchUserLocation = useCallback(async () => {
    try {
      // Request permission first before getting location
      const {granted} = await requestLocationPermission();
      
      if (!granted) {
        setCurrentLocation(null);
        return;
      }

      await new Promise(resolve => setTimeout(resolve, 100));
      
      const location = await getCurrentLocation();
      setCurrentLocation(location);
    } catch (error) {
      setCurrentLocation(null);
      throw error
    }
  }, []);

  // Get jobs based on online/offline state
  // For date filters, return empty array as we'll use schedules data instead
  const jobs = useMemo(() => {
    if (isDateFilter) {
      return [];
    }

    const sourceJobs = isOffline ? jobsToGraphQL(dbJobs) : data?.alljobss?.jobss || [];
    return sourceJobs.filter(job => {
      if (selectedFilter === 'All Jobs' && job?.stage === 'Archived') {
        return false;
      }

      if (STAGE_FILTERS.includes(selectedFilter?.toLowerCase?.())) {
        const normalizedStage = (job?.stage || '')?.toLowerCase();
        if (selectedFilter === 'completed') {
          return normalizedStage === 'complete';
        }
        return normalizedStage === selectedFilter?.toLowerCase();
      }

      return true;
    });
  }, [isOffline, dbJobs, data?.alljobss?.jobss, selectedFilter, isDateFilter]);

  // Update hasMore when data changes (only for GraphQL queries, not API pagination)
  useEffect(() => {
    if (!isApiDriven && data) {
      const totalJobs = data?.alljobss?.Meta?.count;
      setHasMore(jobs.length < totalJobs);
    }
  }, [data, jobs.length, isAdmin, isApiDriven]);

  // Load more jobs for pagination
  const loadMoreJobs = useCallback(async () => {
    if (loading || isFetchingMore || !hasMore || isOffline) return;

    // Don't load more if GraphQL data missing (only matters for GraphQL pagination)
    if (!data?.alljobss && !isApiDriven) {
      return;
    }

    setIsFetchingMore(true);
    const nextPage = apiPage + 1;

    try {
      if (isApiDriven) {
        // Use API pagination when REST API supplies job IDs
        await fetchJobsFromApi(undefined, nextPage, true);
        setApiPage(nextPage);
      } else {
        // Use GraphQL pagination when no search (or for admin)
        const currentCount = jobs.length;
        await fetchMore({
          variables: getQueryVariables(currentCount),
          updateQuery: (prev, {fetchMoreResult}) => {
            if (!fetchMoreResult) return prev;
            return {
              ...prev,
              alljobss: {
                ...prev.alljobss,
                jobss: [
                  ...prev.alljobss.jobss,
                  ...fetchMoreResult.alljobss.jobss.filter(job => !prev.alljobss.jobss.find(j => j._id === job._id)),
                ],
                Meta: fetchMoreResult.alljobss.Meta,
              },
            };
          },
        });
      }
    } catch {
      throw null
    } finally {
      setIsFetchingMore(false);
    }
  }, [
    loading,
    isFetchingMore,
    hasMore,
    isOffline,
    jobs.length,
    fetchMore,
    getQueryVariables,
    data,
    apiPage,
    fetchJobsFromApi,
    isApiDriven,
  ]);

  // Handle distance filter submission
  const handleFilterSubmission = useCallback(
    async selectedDistance => {
      if (!currentLocation?.longitude || !currentLocation?.latitude) {
        toast.show('Please Allow Location Permission', {type: 'danger'});
        return {success: false};
      }

      try {
        const payload = {
          longitude: currentLocation.longitude,
          latitude: currentLocation.latitude,
          inspectorId: userDetails?._id,
          distance: 1000 * selectedDistance,
        };

        const response = await filterData(payload).unwrap();
        const rawJobs = response?.data?.list || [];

        const enrichedJobs = await Promise.all(
          rawJobs.map(async job => {
            const customerId = job?.jobs?.customerId ?? job?.customerId;
            const profile = await getCachedCustomerData(customerId);
            return {
              ...job,
              ...(profile && {customerData: profile}),
            };
          }),
        );

        setFilteredJobs(enrichedJobs);
        setFilterApplied(true);
        return {success: true, jobs: enrichedJobs};
      } catch (error) {
        // toast.show('Something went wrong', {type: 'danger'});
        return {success: false};
      }
    },
    [currentLocation, userDetails, filterData, getCachedCustomerData, toast],
  );

  // Clear distance filter
  const clearDistanceFilter = useCallback(async () => {
    setFilterApplied(false);
    setFilteredJobs([]);
    return refetch();
  }, [refetch]);

  // Memoize schedules data to prevent unnecessary re-renders
  // Use cached data when offline, otherwise use fetched data
  const jobSchedulesData = useMemo(() => {
    if (isOffline && isDateFilter) {
      const schedulesGraphQL = schedulesToGraphQL(dbSchedules);
      if (!dateKey) {
        return schedulesGraphQL;
      }
      return schedulesGraphQL.filter(schedule =>
        Array.isArray(schedule?.schedules) &&
        schedule.schedules.some(block => toDateKey(block.startDateTime || block.startDate) === dateKey),
      );
    }
    return schedulesData?.alljobScheduless?.jobScheduless || [];
  }, [isOffline, isDateFilter, dbSchedules, schedulesData?.alljobScheduless?.jobScheduless, dateKey]);

  const resetApiDrivenFilters = useCallback(() => {
    setJobListIds(null);
    setScheduleJobIds(null);
    setApiPage(1);
    setHasMore(true);
    isApiCallInProgressRef.current = false;
    lastApiCallRef.current = '';
  }, []);

  const getCustomerIdForJobsApi = useCallback(() => {
    if (isCompanyCustomer) {
      return userDetails?.profile?.parentCustomerId || companyCustomerId || userId;
    }
    return userDetails?._id || userId || companyCustomerId;
  }, [isCompanyCustomer, userDetails?._id, userDetails?.profile?.parentCustomerId, companyCustomerId, userId]);

  const fetchJobsFromApi = useCallback(
    async (incomingSearchText = null, pageIndex = 1, append = false) => {
      // For admin: skip API call, GraphQL query will handle filtering directly
      if (isAdmin) {
        resetApiDrivenFilters();
        return;
      }

      if (isOffline) {
        resetApiDrivenFilters();
        return;
      }

      const providedSearch =
        typeof incomingSearchText === 'string' ? incomingSearchText : latestSearchTextRef.current;

      if (typeof incomingSearchText === 'string') {
        latestSearchTextRef.current = providedSearch;
      }

      const trimmedSearch = (providedSearch ?? '').trim();
      const normalizedFilter = (selectedFilter || '')?.toLowerCase();
      const isAllJobs = selectedFilter === 'All Jobs';
      const includeStage = !isAllJobs && STAGE_FILTERS.includes(normalizedFilter);
      const stageValue = includeStage
        ? capitalizeFirstLetter(normalizedFilter === 'completed' ? 'complete' : normalizedFilter)
        : null;
      const includeDate = !isAllJobs && isDateFilter && Boolean(dateKey);
      const hasSearchText = trimmedSearch.length > 0;
      const shouldCallApi = isAllJobs || includeStage || includeDate || hasSearchText;

      if (!shouldCallApi) {
        resetApiDrivenFilters();
        return;
      }

      const customerIdForPayload = getCustomerIdForJobsApi();
      if (!customerIdForPayload) {
        return;
      }

      // Create a unique call key (used for debugging/tracking)
      const callKey = `${trimmedSearch}_${pageIndex}_${selectedFilter}_${dateKey || ''}`;
      
      if (isApiCallInProgressRef.current) {
        return;
      }

      isApiCallInProgressRef.current = true;
      lastApiCallRef.current = callKey;

      const payload = {
        customerId: customerIdForPayload,
        limit: JOBS_SEARCH_LIMIT,
        pageIndex,
      };
      
      if (hasSearchText) {
        payload.searchText = trimmedSearch;
      }

      if (includeStage && stageValue) {
        payload.stage = stageValue;
      }
      
      if (includeDate) {
        payload.date = dateKey;
      }
      
      try {
        const response = await filterJobsData(payload).unwrap();
        const ids = Array.isArray(response?.data?.list) ? response.data.list.filter(Boolean) : [];

        // Update hasMore based on API response (if we got fewer than limit, no more pages)
        setHasMore(ids.length >= JOBS_SEARCH_LIMIT);

        if (append) {
          setJobListIds(prev => {
            const existingIds = Array.isArray(prev) ? prev.filter(id => id !== NO_MATCH_JOB_ID) : [];
            const combinedIds = ids.length > 0 ? [...existingIds, ...ids] : existingIds;
            const finalIds = combinedIds.length > 0 ? combinedIds : NO_MATCH_IDS;
            if (includeDate) {
              setScheduleJobIds(combinedIds.length > 0 ? combinedIds : NO_MATCH_IDS);
            }
            return finalIds;
          });
        } else {
          // For new search/filter: replace IDs
          const normalizedIds = ids.length > 0 ? ids : NO_MATCH_IDS;
          setJobListIds(normalizedIds);
          if (includeDate) {
            setScheduleJobIds(normalizedIds);
          } else {
            setScheduleJobIds(null);
          }
        }
      } catch (err) { 
        resetApiDrivenFilters();
        setHasMore(false);
      } finally {
        isApiCallInProgressRef.current = false;
      }
    },
    [
      isAdmin,
      isOffline,
      selectedFilter,
      isDateFilter,
      dateKey,
      filterJobsData,
      getCustomerIdForJobsApi,
      resetApiDrivenFilters,
    ],
  );

  const handleSearchInput = useCallback(
    async text => {
      const hasExplicitText = typeof text === 'string';
      const rawValue = hasExplicitText ? text : latestSearchTextRef.current;

      if (hasExplicitText) {
        latestSearchTextRef.current = rawValue;
      }

      // Reset page for new search
      setApiPage(1);
      await fetchJobsFromApi(hasExplicitText ? rawValue : undefined, 1, false);
    },
    [fetchJobsFromApi],
  );

  const syncJobsFilters = useCallback(() => {
    // Reset page when filter changes
    setApiPage(1);
    return fetchJobsFromApi(undefined, 1, false);
  }, [fetchJobsFromApi]);

  // Reset pagination when filter changes
  useEffect(() => {
    setApiPage(1);
    setHasMore(true);
  }, [selectedFilter]);


  const loader = [loading, loadingSchedules].some(Boolean);
  return {
    // Data
    jobs,
    jobSchedulesData,
    filteredJobs: isFilterApplied ? filteredJobs : jobs,
    currentLocation,
    hasMore,
    isFilterApplied,

    // Loading states
    loading: loader,
    error,
    isFetchingMore,

    // Functions
    refetch,
    loadMoreJobs,
    fetchUserLocation,
    handleFilterSubmission,
    clearDistanceFilter,
    getCachedCustomerData,
    handleSearchInput,
    syncJobsFilters,

    // Query utilities
    fetchMore,
    fetchJobScheduleData,
  };
}
