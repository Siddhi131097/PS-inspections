import { useCallback, useEffect, useState, useMemo, useRef } from 'react';
import { useQuery } from '@apollo/client';
import AllGraphqlConstant from '../../../shared/graphQl/allGraphQlConstants';
import { upsertJobsFromGraphQL } from '../../../shared/database/services/jobService';
import { upsertSchedulesFromGraphQL } from '../../../shared/database/services/scheduleService';
import { useJobs } from '../../../shared/database/hooks/useJobs';
import { useSchedules } from '../../../shared/database/hooks/useSchedules';
import { jobsToGraphQL, schedulesToGraphQL } from '../../../shared/database/utils/modelToGraphQL';
import { getDateRange, getFilterKey, capitalizeFirstLetter, toDateKey } from '../../../shared/utils/helper/function';
import useIsOffline from '../../../shared/hooks/useIsOffline';
import Client from '../../../shared/graphQl/apolloClient';
import { upsertSitesFromGraphQL } from '../../../shared/database/services/siteService';
import { storeJobMedia, storeJobCompletionId } from '../../../shared/database/services/jobMediaService';
import { useFilterInspectorJobsMutation } from '../../../shared/api/authServices';
import { getTodayDateKey } from '..';
import { getLocalDateKey } from '../../home';

const PAGE_LIMIT = 50; // Limit for pagination
const EXCLUDED_JOB_STAGES = Object.freeze(['deleted', 'Archived']);
const ACTIVE_SCHEDULE_STATUSES = Object.freeze(['active', 'completed']);
const JOBS_SEARCH_LIMIT = 50;
const STAGE_FILTERS = ['completed', 'pending', 'progress'];
const NO_MATCH_JOB_ID = '__NO_MATCH__';
const NO_MATCH_IDS = [NO_MATCH_JOB_ID];

const getJobScheduleBlocks = (job = {}) => {
  const info = job?.jobScheduleInfo || {};
  if (Array.isArray(info?.schedules)) return info.schedules;
  if (Array.isArray(info?.jobScheduleInfo?.schedules)) return info.jobScheduleInfo.schedules;
  if (Array.isArray(info?.schedulesArray)) return info.schedulesArray;
  if (Array.isArray(job?.jobScheduleInfo?.schedulesArray)) return job.jobScheduleInfo.schedulesArray;
  if (Array.isArray(job?.schedules)) return job.schedules;
  return [];
};

const filterJobsByDateKey = (jobs = [], dateKey) => {
  if (!dateKey || !Array.isArray(jobs)) return [];
  return jobs.filter(job => {
    const blocks = getJobScheduleBlocks(job);
    if (Array.isArray(blocks) && blocks.length > 0) {
      return blocks.some(block => {
        const blockKey = toDateKey(block?.startDateTime || block?.startDate);
        return blockKey === dateKey;
      });
    }
    // fallback to dueDate when no schedule info available
    const dueKey = toDateKey(job?.dueDate);
    return dueKey === dateKey;
  });
};

/**
 * Fetch and store site data and job completion media for today's jobs
 * Similar to job details screen implementation
 */
const fetchTodayJobRelatedData = async (jobs) => {
  if (!jobs || jobs.length === 0) return;

  try {
    const uniqueSiteIds = new Set();
    const jobIds = [];

    jobs.forEach((job) => {
      if (job.siteId) uniqueSiteIds.add(job.siteId);
      if (job._id) jobIds.push(job._id);
    });

    // Fetch and store site data
    if (uniqueSiteIds.size > 0) {
      const sitePromises = Array.from(uniqueSiteIds).map(async (siteId) => {
        try {
          const { data } = await Client.query({
            query: AllGraphqlConstant.GET_SITE_BY_ID,
            variables: { id: siteId },
            fetchPolicy: 'network-only',
          });
          return data?.getsites?.sites;
        } catch (err) {
          return null;
        }
      });
      const sites = (await Promise.all(sitePromises)).filter(Boolean);
      if (sites.length > 0) {
        await upsertSitesFromGraphQL(sites);
      }
    }

    // Fetch and store job completion media (if available)
    if (jobIds.length > 0) {
      await Promise.all(
        jobIds.map(async (jobId) => {
          try {
            // Check if job has completion data
            const { data: completionData } = await Client.query({
              query: AllGraphqlConstant.GET_ALL_JOB_COMPLETION_DATA,
              variables: { jobId },
              fetchPolicy: 'network-only',
            });
            const completions = completionData?.alljobCompletions?.jobCompletions || [];
            if (completions.length > 0) {
              const completionId = completions[completions.length - 1]?._id;
              if (completionId) {
                await storeJobCompletionId(jobId, completionId);
              }
            }

            // Fetch job completion media
            try {
              const { data: mediaData } = await Client.query({
                query: AllGraphqlConstant.GET_JOB_COMPLETION_MEDIA,
                variables: { jobId },
                fetchPolicy: 'network-only',
              });
              if (mediaData?.alljobCompletionMedias) {
                await storeJobMedia(jobId, mediaData);
              }
            } catch (err) {
              // No media data, skip
            }
          } catch (err) {
            // No completion data, skip
          }
        })
      );
    }
  } catch (error) {
    // Silently fail - this is background fetching
  }
};

export const useInspectorJobsData = ({
  selectedFilter,
  selectedView,
  calendarSelectedDate,
  userDetails,
  debouncedSearchText,
  isManualOffline = false, // Manual offline mode flag (from Redux - triggers re-render automatically)
  selectedCalendarDate
}) => {
  const networkOffline = useIsOffline(isManualOffline);
  const isOffline = isManualOffline || networkOffline;
  
  const [filterInspectorJobsData] = useFilterInspectorJobsMutation();
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [datesWithJobs, setDatesWithJobs] = useState([]);
  const [jobsCountInfo, setJobsCountInfo] = useState({ fetched: 0, total: 0 });
  const [scheduleCountInfo, setScheduleCountInfo] = useState({ fetched: 0, total: 0 });
  const [selectedDateJobSchedules, setSelectedDateJobSchedules] = useState([]);
  const [jobListIds, setJobListIds] = useState(null);
  const [scheduleJobIds, setScheduleJobIds] = useState(null);
  const [jobsFetchedFromSchedules, setJobsFetchedFromSchedules] = useState([]);
  const latestSearchTextRef = useRef('');
  const isApiCallInProgressRef = useRef(false);
  const lastApiCallRef = useRef('');
  const hasStoredTodayData = useRef(false);
  const hasStoredTomorrowData = useRef(false);

  // Determine if date filter is active
  const isDateFilterActive = useMemo(() => {
    return ['Today', 'Tomorrow', 'Select a Calendar Date'].includes(selectedFilter);
  }, [selectedFilter]);

  // Calculate the date for date filters
  const dateFilterDate = useMemo(() => {
    if (!isDateFilterActive) return null;
    
    if (selectedFilter === 'Today') {
      return getTodayDateKey();
    }
    
    if (selectedFilter === 'Tomorrow') {
      const t = new Date();
      t.setDate(t.getDate() + 1);
      return getLocalDateKey(t); // 🔥 use local fix
    }
    if (selectedFilter === 'Select a Calendar Date' && selectedCalendarDate) {
      return selectedCalendarDate;
    }
    return null;
  }, [isDateFilterActive, selectedFilter, selectedCalendarDate]);

  // Determine job stage filter
  const jobStageFilter = useMemo(() => {
    if (['All Jobs', 'Select a Calendar Date', 'Today', 'Tomorrow'].includes(selectedFilter)) {
      return undefined;
    }
    return capitalizeFirstLetter(selectedFilter === 'Completed' ? 'complete' : selectedFilter);
  }, [selectedFilter]);

  // Build query variables for jobs with pagination
  const jobsQueryVariables = useMemo(
    () => {
      const baseVariables = {
        limit: PAGE_LIMIT,
        stageNin: EXCLUDED_JOB_STAGES,
        contractorAssignmentInfo: { contractorId: userDetails?._id },
        ...(jobStageFilter && { stageIn: [jobStageFilter] }),
      };

      // Use API-provided job IDs only when search is active and we have valid IDs
      const hasSearchText = debouncedSearchText?.trim();
      const hasValidIds = Array.isArray(jobListIds) && jobListIds.length > 0 && 
      !jobListIds.includes(NO_MATCH_JOB_ID);
      
      if (hasSearchText && hasValidIds) {
        baseVariables.idIn = jobListIds;
        
        delete baseVariables.stageIn;
        delete baseVariables.limit;
        delete baseVariables.stageNin;
        delete baseVariables.contractorAssignmentInfo;
      }
      
      return baseVariables;
    },
    [userDetails?._id, jobStageFilter, jobListIds, debouncedSearchText],
  );
  // Build query variables for month schedules (lightweight - for calendar dots only)
  const monthSchedulesQueryVariables = useMemo(() => {
    if (!userDetails?._id) return {};
    
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);

    const formatLocal = (d, t) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}T${t}+0000`;
    };

    return {
      statusIn: ACTIVE_SCHEDULE_STATUSES,
      inspectorId: userDetails?._id,
      ...(jobStageFilter && {jobStageIn: [jobStageFilter]}),
      // jobStageNin: ['Archived'],
      schedules: {
        startDate_gte: formatLocal(start, '00:00:00.000'),
        startDate_lte: formatLocal(end, '23:59:59.999'),
      },
    };
  }, [userDetails?._id, jobStageFilter]);

  // Build query variables for selected date schedules (full job data)
  const schedulesQueryVariables = useMemo(() => {
    const base = {
      statusIn: ACTIVE_SCHEDULE_STATUSES,
      // jobStageNin: ['Archived'],
      inspectorId: userDetails?._id,
      ...(jobStageFilter && { jobStageIn: [jobStageFilter] }),
    };

    const targetDate = selectedView === 'calendar' 
      ? calendarSelectedDate 
      : dateFilterDate;

    if (targetDate) {
      const variables = {
        ...base,
        schedules: getDateRange(targetDate),
      };

      // Use API-provided job IDs only when search is active and we have valid IDs
      const hasSearchText = debouncedSearchText?.trim();
      const hasValidScheduleIds = Array.isArray(scheduleJobIds) && scheduleJobIds.length > 0 && 
      !scheduleJobIds.includes(NO_MATCH_JOB_ID);
      
      if (hasSearchText && hasValidScheduleIds) {
        variables.jobIdIn = scheduleJobIds;
        // Remove stage filter when using API IDs
        delete variables.jobStageIn;
        delete variables.schedules;
        delete variables.statusIn;
        delete variables.inspectorId
      }

      return variables;
    }

    return base;
  }, [userDetails?._id, jobStageFilter, calendarSelectedDate, selectedView, dateFilterDate, scheduleJobIds, debouncedSearchText]);
  
  // GraphQL query for jobs (only when online, not in calendar view, and not using date filter)
  const shouldSkipJobsQuery = useMemo(() => {
    // Skip if offline, calendar view, or date filter active
    if (!userDetails?._id || isOffline || selectedView === 'calendar' || isDateFilterActive) {
      return true;
    }
    // Only wait for API when search text is present
    const hasSearchText = debouncedSearchText?.trim();
    if (hasSearchText) {
      // Wait for API response (jobListIds will be null initially, then set to array)
      if (jobListIds === null) {
        return true; // Still waiting for API
      }
      // If it's NO_MATCH_IDS, skip query (no matches found - show empty)
      if (Array.isArray(jobListIds) && jobListIds.includes(NO_MATCH_JOB_ID)) {
        return true;
      }
      // Valid IDs received, run query
      return false;
    }
    // No search: run query normally
    return false;
  }, [userDetails?._id, isOffline, selectedView, isDateFilterActive, jobListIds, debouncedSearchText]);

  const {
    loading: loadingJobs,
    error,
    data,
    refetch: refetchJobs,
    fetchMore,
  } = useQuery(AllGraphqlConstant.GET_JOBS_WITH_FILTERS, {
    variables: jobsQueryVariables,
    skip: shouldSkipJobsQuery,
    fetchPolicy: 'network-only',
    onCompleted: async (fetchedData) => {
      setIsInitialLoad(false);
      if (!isOffline && fetchedData?.alljobss?.jobss) {
        try {
          const jobs = fetchedData.alljobss.jobss;
          // Save to WatermelonDB
          await upsertJobsFromGraphQL(jobs);
          
          // Check if there are more jobs
          const totalCount = fetchedData?.alljobss?.Meta?.count || 0;
          const currentCount = jobs.length;
          setHasMore(currentCount < totalCount);
        } catch (err) {
          
        }
      }
    },
  });

  // GraphQL query for month schedules (for calendar dots only - lightweight)
  const {
    loading: loadingMonthSchedules,
    data: monthSchedulesData,
    refetch: refetchMonthSchedules,
  } = useQuery(AllGraphqlConstant.ALL_JOB_SCHEDULES_BY_DATE, {
    variables: monthSchedulesQueryVariables,
    skip: !userDetails?._id || isOffline || selectedView !== 'calendar',
    fetchPolicy: 'cache-and-network',
    notifyOnNetworkStatusChange: false,
    onCompleted: async (fetchedData) => {
      // Extract dates with jobs from month schedules (lightweight for calendar dots)
      if (fetchedData?.alljobScheduless?.jobScheduless) {
        const datesSet = new Set();
        fetchedData?.alljobScheduless?.jobScheduless.forEach((jobSchedule) => {
          jobSchedule.schedules?.forEach((block) => {
            const dateKey = toDateKey(block.startDate);
            if (dateKey) datesSet.add(dateKey);
          });
        });
        setDatesWithJobs(Array.from(datesSet));
      }
    },
  });

  // GraphQL query for selected date schedules (full job data when date is clicked or date filter is active)
  const shouldSkipSchedules = useMemo(() => {
    // Skip if offline or not in the right view
    if (!userDetails?._id || isOffline || (selectedView !== 'calendar' && !isDateFilterActive)) {
      return true;
    }
    // For date filters with search: wait for job IDs from API
    const hasSearchText = debouncedSearchText?.trim();
    if (isDateFilterActive && selectedView !== 'calendar' && hasSearchText) {
      // Wait for API response (scheduleJobIds will be null initially, then set to array)
      if (scheduleJobIds === null) {
        return true; // Still waiting for API
      }
      // If it's NO_MATCH_IDS, skip query (no matches found - show empty)
      if (Array.isArray(scheduleJobIds) && scheduleJobIds.includes(NO_MATCH_JOB_ID)) {
        return true;
      }
      // Valid IDs received, run query
      return false;
    }
    // For calendar view or date filters without search: allow query to run normally
    return false;
  }, [userDetails?._id, isOffline, selectedView, isDateFilterActive, scheduleJobIds, debouncedSearchText]);

  const {
    loading: loadingSchedules,
    data: schedulesData,
    refetch: refetchSchedules,
  } = useQuery(AllGraphqlConstant.ALL_JOB_SCHEDULES_BY_DATE, {
    variables: schedulesQueryVariables,
    skip: shouldSkipSchedules,
    fetchPolicy: 'cache-and-network',
    notifyOnNetworkStatusChange: false,
    onCompleted: async (fetchedData) => {
      const jobScheduless = fetchedData?.alljobScheduless?.jobScheduless || [];
      if (jobScheduless.length > 0) {
        try {
          // Extract date from schedules for logging
          const dates = new Set();
          jobScheduless.forEach(js => {
            js.schedules?.forEach(block => {
              const dateKey = toDateKey(block.startDate || block.startDateTime);
              if (dateKey) dates.add(dateKey);
            });
          });
          
          // Save schedules to WatermelonDB (even if offline now, data was fetched while online)
          await upsertSchedulesFromGraphQL(jobScheduless);
          
          // Fetch and cache job details for schedules
          // Extract job IDs from both jobId and jobScheduleInfo._id to match jobsFromSchedules logic
          const uniqueJobIds = [...new Set(
            jobScheduless
            ?.map((j) => j.jobId)
            .filter(Boolean)
          )];
          if (uniqueJobIds.length > 0) {
            try {
              const { data: jobsData } = await Client.query({
                query: AllGraphqlConstant.GET_JOBS_WITH_FILTERS,
                variables: { idIn: uniqueJobIds, stageNin: ['deleted'] },
                fetchPolicy: 'network-only',
              });
              
              if (jobsData?.alljobss?.jobss && jobsData.alljobss.jobss.length > 0) {
                // Store job details in WatermelonDB - this ensures job details are stored with schedule data
                await upsertJobsFromGraphQL(jobsData.alljobss.jobss);
                // Store jobs for use in jobsLookup (needed when date filter is active)
                setJobsFetchedFromSchedules(jobsData.alljobss.jobss);
                // Fetch site data and job completion media only for today's jobs
                const todayDateKey = getTodayDateKey();
                const currentTargetDate = selectedView === 'calendar' 
                  ? calendarSelectedDate 
                  : dateFilterDate;
                if (currentTargetDate === todayDateKey) {
                  fetchTodayJobRelatedData(jobsData.alljobss.jobss).catch(() => {});
                }
              } else {
                // No jobs found, clear the state
                setJobsFetchedFromSchedules([]);
              }
            } catch (err) {
              
              setJobsFetchedFromSchedules([]);
            }
          } else {
            // No job IDs found, clear the state
            setJobsFetchedFromSchedules([]);
          }
          
          setSelectedDateJobSchedules(jobScheduless);
        } catch (err) {
          
          setJobsFetchedFromSchedules([]);
        }
      } else {
        // No schedules found, clear jobs and schedules
        setJobsFetchedFromSchedules([]);
        setSelectedDateJobSchedules([]);
      }
    },
  });

  // Auto-fetch today's data on mount (even if user doesn't click)
  // Skip if manual offline mode is enabled (we want to use stored data only)
  useEffect(() => {
    if (!isOffline && !isManualOffline && userDetails?._id && !hasStoredTodayData.current) {
      const today = getTodayDateKey();
      const todayRange = getDateRange(today);
      
      // Fetch today's schedules in background
      Client.query({
        query: AllGraphqlConstant.ALL_JOB_SCHEDULES_BY_DATE,
        variables: {
          statusIn: ACTIVE_SCHEDULE_STATUSES,
          inspectorId: userDetails._id,
          schedules: todayRange,
          jobStageNin: ['Archived'],
        },
        fetchPolicy: 'network-only',
      })
        .then(async result => {
          const jobScheduless = result?.data?.alljobScheduless?.jobScheduless || [];
          if (jobScheduless.length > 0) {
            await upsertSchedulesFromGraphQL(jobScheduless);

            // Fetch job details
            const uniqueJobIds = [...new Set(jobScheduless?.map(j => j.jobId).filter(Boolean))];
            if (uniqueJobIds.length > 0) {
              const {data: jobsData} = await Client.query({
                query: AllGraphqlConstant.GET_JOBS_WITH_FILTERS,
                variables: {idIn: uniqueJobIds, stageNin: EXCLUDED_JOB_STAGES},
                fetchPolicy: 'network-only',
              });
              if (jobsData?.alljobss?.jobss) {
                await upsertJobsFromGraphQL(jobsData.alljobss.jobss);
                // Fetch site data and job completion media for today's jobs
                fetchTodayJobRelatedData(jobsData.alljobss.jobss).catch(() => {});
              }
            }
          }
          hasStoredTodayData.current = true;
        })
        .catch(err => {
          
        });
    }
  }, [isOffline, isManualOffline, userDetails?._id]);

  // Get jobs from WatermelonDB (reactive when offline)
  // Skip when date filter is active in list/map views (we use schedules instead)
  const dbJobs = useJobs({
    enabled: isOffline,
    contractorId: userDetails?._id,
    stageNin: EXCLUDED_JOB_STAGES,
    ...(jobStageFilter && { stageIn: [jobStageFilter] }),
    sortBy: 'updated_at',
    sortOrder: 'desc',
    limit: isOffline ? undefined : PAGE_LIMIT * page, // Load all when offline, paginated when online
  });

  // Get schedules from WatermelonDB (reactive when offline)
  // When date filter is active, use dateFilterDate (ensures correct date for Today/Tomorrow)
  // Otherwise, use calendarSelectedDate for calendar view
  const targetDateForSchedules = useMemo(() => {
    return isDateFilterActive 
      ? dateFilterDate 
      : (selectedView === 'calendar' ? calendarSelectedDate : null);
  }, [isDateFilterActive, dateFilterDate, selectedView, calendarSelectedDate]);
  
  const dbSchedules = useSchedules({
    enabled: isOffline,
    inspectorId: userDetails?._id,
    statusIn: ACTIVE_SCHEDULE_STATUSES,
    ...(jobStageFilter && { jobStageIn: [jobStageFilter] }),
    ...(targetDateForSchedules && {
      startDate: getDateRange(targetDateForSchedules).startDate_gte,
      endDate: getDateRange(targetDateForSchedules).startDate_lte,
    }),
  });

  // Calculate current month date range for calendar dots
  const currentMonthDateRange = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);

    const formatLocal = (d, t) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}T${t}+0000`;
    };

    return {
      startDate: formatLocal(start, '00:00:00.000'),
      endDate: formatLocal(end, '23:59:59.999'),
    };
  }, []);

  // Get month schedules from WatermelonDB for calendar dots (when offline and in calendar view)
  const dbMonthSchedules = useSchedules({
    enabled: isOffline && selectedView === 'calendar',
    inspectorId: userDetails?._id,
    statusIn: ACTIVE_SCHEDULE_STATUSES,
    ...(jobStageFilter && { jobStageIn: [jobStageFilter] }),
    ...currentMonthDateRange,
  });

  // Convert WatermelonDB models to GraphQL format (parses JSON strings automatically)
  // When date filter is active in list/map views, we don't use regular jobs (we use schedules)
  // IMPORTANT: When isOffline is true, immediately use WatermelonDB data, ignore GraphQL cache
  const regularJobs = useMemo(() => {
    // If NO_MATCH_IDS is set, return empty array (no matches found)
    const hasSearchText = debouncedSearchText?.trim();
    if (hasSearchText && Array.isArray(jobListIds) && jobListIds.includes(NO_MATCH_JOB_ID)) {
      return [];
    }
    
    if (isOffline) {
      // When offline, always use WatermelonDB data (even if empty, it will update reactively)
      const dbJobsData = jobsToGraphQL(dbJobs);
      // Reverse array to match online order (newest first)
      // Online shows: job 5 (newest) at top, job 6, job 7 (oldest) at bottom
      // Offline DB stores: job 7 (first), job 6, job 5 (last) - so reverse to match online
      return dbJobsData.reverse();
    }
    // When online, use GraphQL data as-is (already in correct order: newest first)
    const graphQLJobs = data?.alljobss?.jobss || [];
    return graphQLJobs;
  }, [isOffline, dbJobs, data, isManualOffline, jobListIds, debouncedSearchText]); // Redux state change automatically triggers re-evaluation

  const jobs = useMemo(() => {
    if (isDateFilterActive && (selectedView === 'list' || selectedView === 'map')) {
      return [];
    }
    return regularJobs;
  }, [regularJobs, isDateFilterActive, selectedView]);

  const jobsLookup = useMemo(() => {
    const source = isDateFilterActive ? isOffline ? regularJobs : jobsFetchedFromSchedules : regularJobs;
    return new Map((source || []).map(job => [job?._id, job]));
  }, [isDateFilterActive, regularJobs, jobsFetchedFromSchedules]);

  const schedules = useMemo(() => {
    if (isOffline) {
      // When offline, always use WatermelonDB data (even if empty, it will update reactively)
      const dbSchedulesData = schedulesToGraphQL(dbSchedules);
      return dbSchedulesData;
    }
    // When online, use GraphQL data
    // Use selected date schedules if available, otherwise use month schedules
    if (selectedDateJobSchedules.length > 0) {
      return selectedDateJobSchedules;
    }
    const graphQLSchedules = schedulesData?.alljobScheduless?.jobScheduless || [];
    return graphQLSchedules;
  }, [isOffline, dbSchedules, schedulesData, selectedDateJobSchedules, isManualOffline]); // Redux state change automatically triggers re-evaluation

  const getScheduleBlocks = schedule =>
    schedule?.jobScheduleInfo?.schedules ||
    schedule?.schedules ||
    schedule?.schedulesArray ||
    [];

  const scheduleCountSource = useMemo(() => {
    const referenceDate =
      selectedView === 'calendar'
        ? calendarSelectedDate
        : isDateFilterActive
          ? dateFilterDate
          : null;

    if (!referenceDate) {
      return schedules;
    }

    const referenceKey = toDateKey(referenceDate);
    if (!referenceKey) {
      return schedules;
    }

    return (schedules || []).filter(schedule =>
      getScheduleBlocks(schedule)?.some(block => toDateKey(block?.startDate || block?.startDateTime) === referenceKey),
    );
  }, [schedules, selectedView, calendarSelectedDate, isDateFilterActive, dateFilterDate]);

  useEffect(() => {
    if (!isOffline) {
      return;
    }

    const scheduleRecords = Array.isArray(dbSchedules) ? dbSchedules : [];
    if (scheduleRecords.length === 0) {
      return;
    }
    
  }, [isOffline, dbSchedules]);

  // Convert schedules to jobs format when date filter is active in list/map views
  const jobsFromSchedules = useMemo(() => {
    // Only convert when date filter is active and in list/map views
    if (!isDateFilterActive || selectedView === 'calendar') {
      return [];
    }

    // If NO_MATCH_IDS is set for schedules, return empty array (no matches found)
    const hasSearchText = debouncedSearchText?.trim();
    if (hasSearchText && Array.isArray(scheduleJobIds) && scheduleJobIds.includes(NO_MATCH_JOB_ID)) {
      return [];
    }
    
    const scheduleJobs = [];
    // When online, prioritize selectedDateJobSchedules (from onCompleted, most recent), then schedulesData (from GraphQL query)
    // When offline, use dbSchedules
    const allSchedules = isOffline 
    ? schedulesToGraphQL(dbSchedules)
    : (schedulesData?.alljobScheduless?.jobScheduless || selectedDateJobSchedules || []);
    
    allSchedules.forEach((jobSchedule) => {
      const scheduleJobInfo = jobSchedule?.jobScheduleInfo || {};
      const jobId = scheduleJobInfo?._id || jobSchedule?.jobId;
        if (!jobId) {
          return;
        }

        const cachedJob = jobsLookup.get(jobId);
        const mergedJobScheduleInfo = {
          ...(cachedJob?.jobScheduleInfo || {}),
          ...(scheduleJobInfo?.jobScheduleInfo || scheduleJobInfo || {}),
        };
        
        const mergedJob = {
          ...(cachedJob || {}),
          ...(scheduleJobInfo || {}),
          _id: jobId,
          jobId,
          jobScheduleInfo: {
            ...mergedJobScheduleInfo,
            schedules: jobSchedule?.schedules || mergedJobScheduleInfo?.schedules || [],
          },
        };
        
        scheduleJobs.push(mergedJob);
      });
      
      // Reverse when offline to match online order (newest first)
      if (isOffline) {
        return scheduleJobs.reverse();
    }
    // When online, preserve the order from schedules (already matches server order)
    return scheduleJobs;
  }, [isDateFilterActive, selectedView, isOffline, dbSchedules, selectedDateJobSchedules, schedulesData, jobsLookup, jobsFetchedFromSchedules, scheduleJobIds, debouncedSearchText]);

  // Extract dates from offline schedules for calendar dots
  useEffect(() => {
    if (isOffline && selectedView === 'calendar' && dbMonthSchedules.length > 0) {
      const datesSet = new Set();
      const monthSchedulesGraphQL = schedulesToGraphQL(dbMonthSchedules);
      monthSchedulesGraphQL.forEach((jobSchedule) => {
        jobSchedule.schedules?.forEach((block) => {
          const dateKey = toDateKey(block.startDate);
          if (dateKey) datesSet.add(dateKey);
        });
      });
      setDatesWithJobs(Array.from(datesSet));
    }
  }, [isOffline, selectedView, dbMonthSchedules]);

  // Load more jobs (pagination)
  const loadMoreJobs = useCallback(async () => {
    // Don't load more jobs if:
    // - Already loading
    // - Offline (use WatermelonDB instead)
    // - Calendar view (doesn't use pagination)
    // - Date filter is active (we use schedules, not jobs pagination)
    if (
      loadingJobs || 
      isFetchingMore || 
      !hasMore || 
      isOffline || 
      selectedView === 'calendar' ||
      isDateFilterActive
    ) {
      return;
    }

    // Don't load more if data is not available
    if (!data?.alljobss) {
      return;
    }

    setIsFetchingMore(true);
    const nextPage = page + 1;
    const hasSearchText = debouncedSearchText?.trim();

    try {
      if (hasSearchText) {
        // Use API pagination when search is active
        await fetchJobsFromApi(undefined, nextPage, true);
        setPage(nextPage);
      } else {
        // Use GraphQL pagination when no search
        await fetchMore({
          variables: {
            ...jobsQueryVariables,
            skip: (nextPage - 1) * PAGE_LIMIT,
          },
          updateQuery: (prev, { fetchMoreResult }) => {
            if (!fetchMoreResult || !fetchMoreResult.alljobss) {
              return prev;
            }
            
            // Add null checks for prev data
            if (!prev || !prev.alljobss || !prev.alljobss.jobss) {
              if (!prev) {
                return {
                  alljobss: {
                    jobss: fetchMoreResult.alljobss.jobss || [],
                    Meta: fetchMoreResult.alljobss.Meta || {},
                  },
                };
              }
              return prev;
            }
            
            const prevJobs = prev.alljobss.jobss || [];
            const newJobs = fetchMoreResult.alljobss.jobss || [];
            const uniqueNewJobs = newJobs.filter(
              (job) => !prevJobs.find((j) => j._id === job._id),
            );

            // Save new jobs to WatermelonDB
            if (uniqueNewJobs.length > 0) {
              upsertJobsFromGraphQL(uniqueNewJobs).catch((err) => {
                
              });
            }

            const totalCount = fetchMoreResult?.alljobss?.Meta?.count || 0;
            const currentCount = prevJobs.length + uniqueNewJobs.length;
            setHasMore(currentCount < totalCount);

            return {
              ...prev,
              alljobss: {
                ...prev.alljobss,
                jobss: [...prevJobs, ...uniqueNewJobs],
                Meta: fetchMoreResult.alljobss.Meta,
              },
            };
          },
        });
        setPage(nextPage);
      }
    } catch (err) {
      
    } finally {
      setIsFetchingMore(false);
    }
  }, [loadingJobs, isFetchingMore, hasMore, isOffline, page, jobsQueryVariables, fetchMore, selectedView, isDateFilterActive, data, debouncedSearchText, fetchJobsFromApi]);

  // Reset pagination when filter changes
  useEffect(() => {
    setPage(1);
    setHasMore(true);
  }, [selectedFilter, debouncedSearchText]);

  // Reset API-driven filters when filter changes
  const resetApiDrivenFilters = useCallback(() => {
    setJobListIds(null);
    setScheduleJobIds(null);
  }, []);

  // Fetch jobs from inspector search API (only when search text is present)
  const fetchJobsFromApi = useCallback(
    async (incomingSearchText = null, pageIndex = 1, append = false) => {
      // Skip API call for calendar view or offline
      if (selectedView === 'calendar' || isOffline) {
        resetApiDrivenFilters();
        return;
      }

      if (!userDetails?._id) {
        return;
      }

      const providedSearch =
        typeof incomingSearchText === 'string' ? incomingSearchText : latestSearchTextRef.current;

      if (typeof incomingSearchText === 'string') {
        latestSearchTextRef.current = incomingSearchText;
      }

      const trimmedSearch = (providedSearch ?? '').trim();
      const hasSearchText = trimmedSearch.length > 0;

      // Only call API when there's search text
      if (!hasSearchText) {
        resetApiDrivenFilters();
        return;
      }

      // Create a unique call key to prevent duplicate calls
      const callKey = `${trimmedSearch}_${pageIndex}_${selectedFilter}_${dateFilterDate || ''}`;
      
      // Prevent duplicate calls
      if (isApiCallInProgressRef.current && lastApiCallRef.current === callKey) {
        return;
      }

      isApiCallInProgressRef.current = true;
      lastApiCallRef.current = callKey;

      const normalizedFilter = (selectedFilter || '').toLowerCase();
      const isAllJobs = selectedFilter === 'All Jobs';
      const includeStage = !isAllJobs && STAGE_FILTERS.includes(normalizedFilter);
      const stageValue = includeStage
        ? capitalizeFirstLetter(normalizedFilter === 'completed' ? 'complete' : normalizedFilter)
        : null;
      const includeDate = !isAllJobs && isDateFilterActive && Boolean(dateFilterDate);

      const payload = {
        inspectorId: userDetails._id,
        limit: JOBS_SEARCH_LIMIT,
        pageIndex,
        searchText: trimmedSearch,
      };

      if (includeStage && stageValue) {
        payload.stage = stageValue;
      }

      if (includeDate) {
        payload.date = dateFilterDate;
      }

      try {
        
        const response = await filterInspectorJobsData(payload).unwrap();
        
        const ids = Array.isArray(response?.data?.list) ? response.data.list.filter(Boolean) : [];
        
        if (append && Array.isArray(jobListIds)) {
          // For pagination: append new IDs to existing ones
          const existingIds = jobListIds.filter(id => id !== NO_MATCH_JOB_ID);
          const newIds = ids.length > 0 ? [...existingIds, ...ids] : existingIds;
          const finalIds = newIds.length > 0 ? newIds : NO_MATCH_IDS;
          setJobListIds(finalIds);
          if (includeDate) {
            setScheduleJobIds(newIds.length > 0 ? newIds : NO_MATCH_IDS);
          }
          // Clear fetched jobs if NO_MATCH
          if (finalIds.includes(NO_MATCH_JOB_ID)) {
            setJobsFetchedFromSchedules([]);
          }
        } else {
          // For new search: replace IDs
          const normalizedIds = ids.length > 0 ? ids : NO_MATCH_IDS;
          setJobListIds(normalizedIds);
          if (includeDate) {
            setScheduleJobIds(normalizedIds);
          } else {
            setScheduleJobIds(null);
          }
          // Clear fetched jobs if NO_MATCH
          if (normalizedIds.includes(NO_MATCH_JOB_ID)) {
            setJobsFetchedFromSchedules([]);
          }
        }
      } catch (err) {
        resetApiDrivenFilters();
      } finally {
        isApiCallInProgressRef.current = false;
      }
    },
    [
      isOffline,
      selectedFilter,
      isDateFilterActive,
      dateFilterDate,
      filterInspectorJobsData,
      userDetails?._id,
      selectedView,
      resetApiDrivenFilters,
      jobListIds,
    ],
  );

  // Handle search input
  const handleSearchInput = useCallback(
    async text => {
      const trimmedText = (text ?? '').trim();
      
      // Update ref
      latestSearchTextRef.current = trimmedText;

      // If search is empty, clear filters and return
      if (!trimmedText) {
        resetApiDrivenFilters();
        return;
      }

      // Call API with search text
      await fetchJobsFromApi(trimmedText);
    },
    [fetchJobsFromApi, resetApiDrivenFilters],
  );

  // Call API again when filter changes if search text is active
  useEffect(() => {
    // Only trigger if search text exists and not in calendar view and not offline
    const hasSearchText = debouncedSearchText?.trim() || latestSearchTextRef.current?.trim();
    if (hasSearchText && selectedView !== 'calendar' && !isOffline && userDetails?._id) {
      // Reset page and call API with current search text and new filter
      setPage(1);
      fetchJobsFromApi(undefined, 1, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFilter, dateFilterDate]);

  // Reset schedule job IDs and fetched jobs when date filter changes
  useEffect(() => {
    if (!isDateFilterActive) {
      setScheduleJobIds(null);
      setJobsFetchedFromSchedules([]);
    }
  }, [isDateFilterActive]);

  useEffect(() => {
    if (!dateFilterDate) {
      setScheduleJobIds(null);
      setJobsFetchedFromSchedules([]);
    }
  }, [dateFilterDate]);

  // Return jobs based on filter type
  // When date filter is active (Today/Tomorrow/Select a Calendar Date), show jobs from schedules
  // Otherwise, show regular jobs (Progress/Pending/Completed/All Jobs)
  const finalJobs = useMemo(() => {
    if (isDateFilterActive && (selectedView === 'list' || selectedView === 'map')) {
      if (Array.isArray(jobsFromSchedules) && jobsFromSchedules.length > 0) {
        return jobsFromSchedules;
      }

      if (isOffline && Array.isArray(regularJobs) && regularJobs.length > 0) {
        const targetKey = toDateKey(dateFilterDate || calendarSelectedDate);
        const filteredFallback = filterJobsByDateKey(regularJobs, targetKey);
        if (filteredFallback.length > 0) {
          return filteredFallback;
        }
        return regularJobs;
      }

      return [];
    }

    return Array.isArray(jobs) ? jobs : [];
  }, [
    jobs,
    jobsFromSchedules,
    isDateFilterActive,
    selectedView,
    isOffline,
    regularJobs,
    dateFilterDate,
    calendarSelectedDate,
  ]);

  useEffect(() => {
    if (selectedView === 'calendar') {
      const fetched = scheduleCountSource?.length ?? 0;
      setJobsCountInfo({
        fetched,
        total: fetched,
      });
      return;
    }

    if (isDateFilterActive && (selectedView === 'list' || selectedView === 'map')) {
      const fetched = jobsFromSchedules?.length ?? 0;
      setJobsCountInfo({
        fetched,
        total: fetched,
      });
      return;
    }

    if (isOffline) {
      const offlineFetched = dbJobs?.length ?? 0;
      setJobsCountInfo({
        fetched: offlineFetched,
        total: offlineFetched,
      });
      return;
    }

    const fetched = regularJobs?.length ?? 0;
    const total = data?.alljobss?.Meta?.count ?? fetched;
    setJobsCountInfo({
      fetched,
      total,
    });
  }, [
    isOffline,
    isDateFilterActive,
    selectedView,
    jobsFromSchedules,
    dbJobs,
    regularJobs,
    data,
    scheduleCountSource,
  ]);

  useEffect(() => {
    const fetched = scheduleCountSource?.length ?? 0;
    const isDateSpecific = selectedView === 'calendar' || isDateFilterActive;

    if (isOffline || isDateSpecific) {
      setScheduleCountInfo({
        fetched,
        total: fetched,
      });
      return;
    }

    const total =
      schedulesData?.alljobScheduless?.Meta?.count ??
      monthSchedulesData?.alljobScheduless?.Meta?.count ??
      fetched;

    setScheduleCountInfo({
      fetched,
      total,
    });
  }, [scheduleCountSource, isOffline, schedulesData, monthSchedulesData, selectedView, isDateFilterActive]);

  return {
    jobs: finalJobs,
    schedules,
    datesWithJobs,
    loading: loadingJobs || loadingSchedules,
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
  };
};
