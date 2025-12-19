import {useEffect, useState, useRef, useCallback, useMemo} from 'react';
import {useMutation, useLazyQuery, useQuery} from '@apollo/client';
import { useToast } from 'react-native-toast-notifications';
import NetInfo from '@react-native-community/netinfo';
import {useFocusEffect} from '@react-navigation/native';
import {useSendNotificationMutation, useUpdateJobNoteMutation} from '../../../shared/api/authServices';
import AllGraphqlConstant from '../../../shared/graphQl/allGraphQlConstants';
import JobUpdateService from '../../../shared/utils/helper/JobUpdateService';
import {useSelector} from 'react-redux';
import { useUpdateSimproJobMutation, useUpdateJobScheduleDateMutation } from '../../../shared/api/simproServices';
import moment from 'moment';
import {useJobDetails} from '../../../shared/database/hooks/useJobDetails';
import {useSiteDetails} from '../../../shared/database/hooks/useSiteDetails';
import {upsertJobsFromGraphQL, updateJobLocally} from '../../../shared/database/services/jobService';
import { updateScheduleLocally } from '../../../shared/database/services/scheduleService';
import { queueJobDetailUpdate } from '../../../shared/utils/helper/offlineJobDetailsQueue';
import useManualOfflineMode from '../../../shared/hooks/useManualOfflineMode';
import {safeSplitGet, safeFirst} from '../../../shared/utils/helper/safeArrayAccess';

const mergeScheduleDateString = (formattedDate, original) => {
  if (!formattedDate) return original;
  const timePart = original && original.includes(' ') ? safeSplitGet(original, ' ', 1) : '00:00:00';
  return `${moment(formattedDate).format('MM/DD/YYYY')} ${timePart}`;
};

const mergeScheduleDateTime = (formattedDate, dateTime) => {
  if (!formattedDate || !dateTime || !dateTime.includes('T')) {
    return dateTime;
  }
  const [, timePart] = dateTime.split('T');
  return `${formattedDate}T${timePart}`;
};

const mapScheduleBlocks = (blocks = [], formattedDate) =>
  blocks.map(block => ({
    ...block,
    startDate: block?.startDate ? mergeScheduleDateString(formattedDate, block?.startDate) : block?.startDate,
    endDate: block?.endDate ? mergeScheduleDateString(formattedDate, block?.endDate) : block?.endDate,
    startDateTime: mergeScheduleDateTime(formattedDate, block?.startDateTime),
    endDateTime: mergeScheduleDateTime(formattedDate, block?.endDateTime),
  }));

const buildUpdatedScheduleData = (jobScheduleInfoList = [], scheduleMatch, formattedDate) => {
  let hasTargetUpdate = false;
  const updatedJobScheduleInfo = jobScheduleInfoList.map(info => {
    const matchesExternalId = !!scheduleMatch?.externalScheduleId &&
      (info?.externalScheduleId === scheduleMatch?.externalScheduleId ||
        info?.jobScheduleExternalId === scheduleMatch?.externalScheduleId);

    const matchesInternalId =
      info?._id === scheduleMatch?._id ||
      info?._id === scheduleMatch?.jobScheduleInfo?._id;

    const matchesScheduleBlock =
      Array.isArray(info?.schedules) &&
      info.schedules.some(
        block =>
          block?.externalScheduleId === scheduleMatch?.externalScheduleId ||
          block?._id === scheduleMatch?._id,
      );

    const shouldUpdate =
      !scheduleMatch?.externalScheduleId || matchesExternalId || matchesInternalId || matchesScheduleBlock;

    if (!shouldUpdate) return info;
    hasTargetUpdate = true;

    return {
      ...info,
      schedules: mapScheduleBlocks(info?.schedules || [], formattedDate),
    };
  });

  const updatedScheduleInfo = scheduleMatch?.jobScheduleInfo
    ? {
        ...scheduleMatch.jobScheduleInfo,
        schedules: mapScheduleBlocks(scheduleMatch.jobScheduleInfo?.schedules || [], formattedDate),
      }
    : null;

  const updatedSchedulesArray = mapScheduleBlocks(
    scheduleMatch?.schedulesArray || scheduleMatch?.schedules || [],
    formattedDate,
  );

  return {
    updatedJobScheduleInfo: hasTargetUpdate ? updatedJobScheduleInfo : [],
    updatedScheduleInfo,
    updatedSchedulesArray
  };
};

const buildOptimisticJobScheduleInfo = (jobScheduleInfoList = [], formattedDate) =>
  jobScheduleInfoList.map(info => ({
    ...info,
    schedules: mapScheduleBlocks(info?.schedules || [], formattedDate),
  }));

export const useJobDetailsLogic = ({ jobId, navigation }) => {
  const bottomSheetModalRef = useRef(null);
  const toast = useToast();

  // State variables
  const [jobDetails, setJobDetails] = useState(null);
  const [siteId, setSiteId] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageArray, setImageArray] = useState([]);
  const [mainLoading, setMainLoading] = useState(false);
  const [networkOffline, setNetworkOffline] = useState(false);
  const [openModal, setOpenModal] = useState({ state: false, current: 'stage' });
  const { isManualOffline } = useManualOfflineMode();
  const isOffline = isManualOffline || networkOffline;

  // Mutations
  const [updateJobAssignment, {loading: updateJobAssignmentLoading}] = useMutation(AllGraphqlConstant.UPDATE_JOB_ASSIGNMENT);
  const [updateJob, {loading: updateJobLoading}] = useMutation(AllGraphqlConstant.UPDATE_JOB_MUTATION);
  const [sendNotification, {isLoading: SendNotificationLoading}] = useSendNotificationMutation(); // TODO: Uncomment when notifications are needed
  const [updateSimproJob, {isLoading: updateSimproJobLoading}] = useUpdateSimproJobMutation();
  const [updateJobScheduleDate] = useUpdateJobScheduleDateMutation();
  const [updateJobNote, {isLoading: updateJobNoteLoading}] = useUpdateJobNoteMutation();

  const { data: all_external } = useQuery(AllGraphqlConstant.ALL_EXTERNAL_LOOKUPS, {
    variables: { typeIn: ['statusCode'] },
    fetchPolicy: 'cache-first', // ✅ Use cache instead of network-only
  });

  const { data: allJobSchedulesData } = useQuery(AllGraphqlConstant.ALL_JOB_SCHEDULES, {
    variables: { statusIn: ["active"] },
    fetchPolicy: 'network-only', 
  });

  const { data: installationType } = useQuery(AllGraphqlConstant.GET_DESCRIPTION_TYPES, {
    fetchPolicy: 'cache-first', // ✅ Use cache instead of network-only
  });
  
  // Use WatermelonDB hook for job details
  const {jobDetails: dbJobDetails, loading: jobDetailsLoading, refetch: refetchJobDetails} = useJobDetails(jobId);

  // Fetch job details (for online updates)
  const {data, loading, refetch} = useQuery(AllGraphqlConstant.GET_JOB_BY_ID, {
    variables: {id: jobId},
    skip: !jobId || isOffline,
    fetchPolicy: 'network-only',
    onCompleted: async fetchedData => {
      const job = fetchedData?.getjobs?.jobs;
      if (job && !isOffline) {
        await upsertJobsFromGraphQL([job]);
      }
    },
  });

  // Use WatermelonDB hook for site details
  const {siteDetails: dbSiteDetails, loading: siteDetailsLoading, refetch: refetchSiteDetails} = useSiteDetails(siteId);

  // Fetch site details (for online updates)
  const {data: siteData} = useQuery(AllGraphqlConstant.GET_SITE_BY_ID, {
    variables: {id: siteId},
    skip: !siteId || isOffline,
    fetchPolicy: 'network-only',
    onCompleted: async fetchedData => {
      const site = fetchedData?.getsites?.sites;
      if (site && !isOffline) {
        const {upsertSitesFromGraphQL} = await import('../../../shared/database/services/siteService');
        await upsertSitesFromGraphQL([site]);
      }
    },
  });

  // Resolve job details - use WatermelonDB when offline, GraphQL when online
  const resolvedJobDetails = useMemo(() => {
    if (isOffline) {
      return dbJobDetails;
    }
    return data?.getjobs?.jobs || dbJobDetails;
  }, [isOffline, dbJobDetails, data]);

  // Resolve site - use WatermelonDB when offline, GraphQL when online
  const resolvedSite = useMemo(() => {
    if (isOffline) {
      return dbSiteDetails;
    }
    return siteData?.getsites?.sites || dbSiteDetails;
  }, [isOffline, dbSiteDetails, siteData]);

  const firstContractorAssignment = safeFirst(resolvedJobDetails?.contractorAssignmentInfo);
  const assignedJobId = firstContractorAssignment?.jobAssignmentId;

  // Fetch job assignment
  const { data: jobAssignmentsData, refetch: jobAssignmentsDataRefetch } = useQuery(AllGraphqlConstant.GET_ALL_JOB_ASSIGNMENTS, {
    variables: { id: assignedJobId, statusNin: "deleted" },
    skip: !assignedJobId,
    fetchPolicy: 'cache-first', // ✅ Use cache instead of network-only
  });

  // ✅ OPTIMIZATION: Consolidate user profile queries
  const jobCreatorCustomerId = resolvedJobDetails?.customerId;
  const inspectorId = firstContractorAssignment?.contractorId;

  const [fetchCustomerData, {data: customerData, loading: customerDataLoader}] = useLazyQuery(AllGraphqlConstant.GET_USER_PROFILE, {
    variables: {id: jobCreatorCustomerId},
    fetchPolicy: 'cache-first',
  });

  const {data: inspectorsData, loading: inspectorDataLoader} = useQuery(AllGraphqlConstant.GET_USER_PROFILE, {
    variables: {id: inspectorId},
    skip: !inspectorId,
    fetchPolicy: 'cache-first',
  });

  const firstCustomerUser = safeFirst(customerData?.getusers?.users);
  const {data: userImageApiResponse, loading: userImageLoader} = useQuery(AllGraphqlConstant.GET_MEDIA, {
    variables: { id: firstCustomerUser?.profile?.profilePictureId },
    skip: !firstCustomerUser?.profile?.profilePictureId,
    fetchPolicy: 'cache-first',
  });

  // ✅ OPTIMIZATION: Add checklist query here instead of in child component
  const firstJobInfo = safeFirst(resolvedJobDetails?.jobInfo);
  const { data: checklistData, loading: checklistLoading } = useQuery(AllGraphqlConstant.GET_JOB_COMPLETION_CHECKLIST, {
    variables: { id: firstJobInfo?.jobCompletionId },
    skip: !firstJobInfo?.jobCompletionId,
    fetchPolicy: 'cache-first',
  });

  // ✅ OPTIMIZATION: Memoize processed data
  const allInstallationType = useMemo(() => 
    installationType?.allinstallationTypess?.installationTypess || []
  , [installationType]);

  const allExternalLookups = useMemo(() => 
    all_external?.allexternalLookupss?.externalLookupss || []
  , [all_external]);

  const userImageUrl = useMemo(() => 
    userImageApiResponse?.getmedia?.media?.fileUrl
  , [userImageApiResponse]);

  // Get current user from Redux
  const userDetails = useSelector(state => state.users.userDetails);

  const applyLocalScheduleInfo = useCallback((nextJobScheduleInfo, targetJobId) => {
    if (!nextJobScheduleInfo || !targetJobId) return;

    setJobDetails(prevJob => {
      if (!prevJob || prevJob._id !== targetJobId) {
        return prevJob;
      }

      return {
        ...prevJob,
        jobScheduleInfo: nextJobScheduleInfo,
      };
    });
  }, [setJobDetails]);

  // Handle image modal logic
  const handleImageClick = useCallback((mediaFiles, url) => {
    setImageArray(mediaFiles.map(file => file.fileUrl));
    setSelectedImage(url);
    setIsModalVisible(true);
  }, []);

  // Open bottom sheet modal for decline confirmation
  const confirmDecline = useCallback(() => {
    bottomSheetModalRef.current?.present();
  }, []);

  // Accept job logic
  const handleAcceptJob = useCallback(async inspectorId => {
    try {
      const res = await updateJobAssignment({
        variables: {
          id: assignedJobId,
          updates: {status: 'accepted', updatedAt: new Date()},
        },
      });
      if (res) {
        // await sendNotification({
        //   notificationFor: 'JobAssignment',
        //   data: {
        //     notificationName: 'JobAssignmentResponseByInspector',
        //     jobId,
        //     status: 'accepted',
        //     inspectorId,
        //   },
        // }).unwrap();
        refetch();
        jobAssignmentsDataRefetch();
      }
    } catch (err) {
      throw err
    }
  }, [assignedJobId, updateJobAssignment, sendNotification, jobId, refetch, jobAssignmentsDataRefetch]);

  // Decline job logic
  const handleDeclineJob = useCallback(async inspectorId => {
    try {
      const simproJobId = data?.getjobs?.jobs?.externalJobId;
      const simproPayload = {
        body: { Technicians: [] },
        jobID: parseInt(simproJobId),
      };
      await updateSimproJob(simproPayload).unwrap();
      const res = await updateJobAssignment({
        variables: {
          id: assignedJobId,
          updates: {status: 'rejected', updatedAt: new Date()},
        },
      });
      if (res) {
        await updateJob({
          variables: {
            id: jobId,
            updates: {contractorAssignmentInfo: []},
          },
        });
        // await sendNotification({
        //   notificationFor: 'JobAssignment',
        //   data: {
        //     notificationName: 'JobAssignmentResponseByInspector',
        //     jobId,
        //     status: 'rejected',
        //     inspectorId,
        //   },
        // }).unwrap();
        
        refetch();
        jobAssignmentsDataRefetch();
        toast.show("Job has not been assigned", { type: 'warning', placement: 'top' });
        navigation.reset({index: 0, routes: [{name: 'HomeTab', params: {screen: 'Home'}}]});
      }
    } catch (err) {
      throw err
    }
  }, [data, updateSimproJob, assignedJobId, updateJobAssignment, updateJob, jobId, sendNotification, refetch, jobAssignmentsDataRefetch, toast, navigation]);

  // Update job stage
  const updateJobStage = useCallback(async stage => {
    try {
      setMainLoading(true);
      const response = await updateJob({
        variables: {
          id: resolvedJobDetails?._id,
          updates: { stage },
        },
      });
      await JobUpdateService.updateSimproJob({
        jobID: resolvedJobDetails?.externalJobId,
        body: { Stage: stage === 'Completed' ? 'Complete' : stage },
      });
      if (response) {
        refetch();
        setOpenModal({ state: false, current: 'stage' });
      }
    } catch (err) {
    } finally {
      setMainLoading(false);
    }
  }, [resolvedJobDetails, updateJob, refetch]);

  // Update Job Status
  const updateJobStatus = useCallback(async statusId => {
    const statusData = allExternalLookups.filter(data => data.externalFieldId === statusId);
    const selectedStatus = safeFirst(statusData);
    if (!selectedStatus) {
      toast.show('Unable to find selected status.', { type: 'danger' });
      return;
    }

    const statusPayload = {
      ID: selectedStatus.externalFieldId,
      Name: selectedStatus.name,
    };

    if (isOffline) {
      await queueJobDetailUpdate({
        jobId: resolvedJobDetails?._id,
        type: 'status',
        payload: {
          statusId: selectedStatus.externalFieldId,
          statusName: selectedStatus.name,
          externalJobId: resolvedJobDetails?.externalJobId,
        },
      });
      await updateJobLocally(resolvedJobDetails?._id, {
        status: statusPayload,
        isDirty: true,
      });
      toast.show('Status saved offline and will sync when you are back online.', {
        type: 'success',
        placement: 'top',
      });
      setOpenModal({ state: false, current: 'status' });
      return;
    }

    try {
      setMainLoading(true);
      await JobUpdateService.updateSimproJob({
        jobID: resolvedJobDetails?.externalJobId,
        body: {Status: statusId},
      });

      const response = await updateJob({
        variables: {
          id: resolvedJobDetails?._id,
          updates: {
            status_UPDATE: statusPayload,
          },
        },
      });
      if (response) {
        refetch();
        setOpenModal({state: false, current: 'status'});
      }
    } catch (err) {
      const firstResponseError = safeFirst(err?.response?.data?.errors);
      const firstDataError = safeFirst(err?.data?.errors);
      const errorMessage = 
        firstResponseError?.message || 
        firstDataError?.message || 
        err?.data?.message || 
        err?.message ||
        "Sorry we are currently not able update status.";
        
      toast.show(errorMessage, { type: 'danger' });
    } finally {
      setMainLoading(false);
    }
  }, [allExternalLookups, resolvedJobDetails, updateJob, refetch, toast, isOffline, queueJobDetailUpdate, updateJobLocally]);

  // Update inspector and customer notes
  const updateInspectorNotes = useCallback(async (notesText) => {
    const normalizedNote = notesText ?? '';
    if (isOffline) {
      await queueJobDetailUpdate({
        jobId: resolvedJobDetails?._id,
        type: 'inspectorNote',
        payload: {
          note: normalizedNote,
          noteFor: 'inspector',
        },
      });
      await updateJobLocally(resolvedJobDetails?._id, {
        inspectorNotes: normalizedNote,
        isDirty: true,
      });
      toast.show('Inspector note saved offline and will sync automatically later.', {
        type: 'success',
        placement: 'top',
      });
      return;
    }

    try {
      setMainLoading(true);
      await updateJob({
        variables: {
          id: resolvedJobDetails?._id,
          updates: { inspectorNotes: normalizedNote },
        },
      });
      await updateJobNote({
        jobId: resolvedJobDetails?._id,
        note: normalizedNote,
        noteFor: 'inspector',
      });
      await refetch();
    } catch (err) {
      throw err;
    } finally {
      setMainLoading(false);
    }
  }, [resolvedJobDetails, updateJob, refetch, updateJobNote, isOffline, toast, queueJobDetailUpdate, updateJobLocally]);

  const updateCustomerNotes = useCallback(async (notesText) => {
    try {
      setMainLoading(true);
      await updateJob({
        variables: {
          id: resolvedJobDetails?._id,
          updates: { customerNotes: notesText ?? '' },
        },
      });
      await updateJobNote({
        "jobId": resolvedJobDetails?._id,
        "note": notesText,
        "noteFor": "customer"
      })
      await refetch();
    } catch (err) {
      throw err
    } finally {
      setMainLoading(false);
    }
  }, [resolvedJobDetails, updateJob, refetch]);

  // Update scheduled date
  const updateScheduledDate = useCallback(async pickedDate => {
    try {
      const currentJob = jobDetails || resolvedJobDetails;
      if (!currentJob?._id) {
        toast.show('Unable to find job details. Please try again.', { type: 'danger', placement: 'top' });
        return;
      }
      const formatted = moment(pickedDate).format('YYYY-MM-DD');
      const schedules = allJobSchedulesData?.alljobScheduless?.jobScheduless ?? [];
      const match = schedules.find(s => s?.jobId === currentJob?._id);
      
      if (!match) {
        toast.show('No schedule found for this job', {type: 'warning', placement: 'top'});
        return;
      }

      const payload = {
        jobID: parseInt(currentJob?.externalJobId),
        sectionID: match?.externalSectionId,
        costCenterID: match?.externalCostCenterId,
        scheduleID: match?.externalScheduleId,
        body: {Date: formatted},
      };

      const {
        updatedJobScheduleInfo,
        updatedScheduleInfo,
        updatedSchedulesArray,
      } = buildUpdatedScheduleData(currentJob?.jobScheduleInfo, match, formatted);

      const optimisticJobScheduleInfo =
        (updatedJobScheduleInfo && updatedJobScheduleInfo.length > 0
          ? updatedJobScheduleInfo
          : buildOptimisticJobScheduleInfo(currentJob?.jobScheduleInfo || [], formatted)) || [];

      if (isOffline) {
        await queueJobDetailUpdate({
          jobId: currentJob?._id,
          type: 'scheduleDate',
          payload: {
            ...payload,
            formattedDate: formatted,
            scheduleServerId: match?._id,
            updatedJobScheduleInfo: optimisticJobScheduleInfo,
            updatedScheduleInfo,
            updatedSchedulesArray,
          },
        });

        if (optimisticJobScheduleInfo?.length) {
          await updateJobLocally(currentJob?._id, {
            jobScheduleInfo: optimisticJobScheduleInfo,
            isDirty: true,
          });
          applyLocalScheduleInfo(optimisticJobScheduleInfo, currentJob?._id);
        }

        if (match?._id && updatedSchedulesArray) {
          await updateScheduleLocally(match._id, {
            schedulesArray: updatedSchedulesArray,
            jobScheduleInfo: updatedScheduleInfo || match?.jobScheduleInfo,
            isDirty: true,
          });
        }

        toast.show('Schedule date saved offline and will sync when you are back online.', {
          type: 'success',
          placement: 'top',
        });
        return;
      }
      
      // Update via API
      await updateJobScheduleDate(payload).unwrap();
      
      // Immediately update local database for instant UI update
      if (optimisticJobScheduleInfo?.length) {
        await updateJobLocally(currentJob?._id, {
          jobScheduleInfo: optimisticJobScheduleInfo,
          isDirty: false,
        });
        applyLocalScheduleInfo(optimisticJobScheduleInfo, currentJob?._id);
      }

      if (match?._id && updatedSchedulesArray) {
        await updateScheduleLocally(match._id, {
          schedulesArray: updatedSchedulesArray,
          jobScheduleInfo: updatedScheduleInfo || match?.jobScheduleInfo,
          isDirty: false,
        });
      }
      
      // Refresh both GraphQL cache and WatermelonDB
      await Promise.all([
        refetch(),
        refetchJobDetails(),
      ]);
      
      toast.show('Scheduled date updated successfully', { type: 'success', placement: 'top' });
      return true
    } catch (err) {
      const firstError = safeFirst(err?.data?.errors);
      toast.show(firstError?.message || 'Job cost center schedule not found.', { type: 'danger', placement: 'top' });
    }
  }, [resolvedJobDetails, jobDetails, allJobSchedulesData, updateJobScheduleDate, refetch, refetchJobDetails, toast, isOffline, queueJobDetailUpdate, updateJobLocally, updateScheduleLocally, applyLocalScheduleInfo]);

  // Set offline mode listener
  useEffect(() => {
    const computeOffline = state =>
      !(state?.isConnected && (state?.isInternetReachable === null || state?.isInternetReachable === undefined || state?.isInternetReachable));

    const init = async () => {
      const state = await NetInfo.fetch();
      setNetworkOffline(computeOffline(state));
    };

    const unsubscribe = NetInfo.addEventListener(state => setNetworkOffline(computeOffline(state)));
    init();
    return () => unsubscribe();
  }, []);

  // Set site ID from job data
  useEffect(() => {
    if (data?.getjobs?.jobs?.siteId) setSiteId(data.getjobs.jobs.siteId);
  }, [data]);

  // Update job details from fresh data
  useEffect(() => {
    const job = resolvedJobDetails;
    if (job) setJobDetails(job);
  }, [resolvedJobDetails]);

  // Resolve site ID from resolved job
  useEffect(() => {
    if (resolvedJobDetails?.siteId) setSiteId(resolvedJobDetails.siteId);
  }, [resolvedJobDetails?.siteId]);

  // Fetch customer profile after getting ID
  useEffect(() => {
    if (jobCreatorCustomerId) fetchCustomerData();
  }, [jobCreatorCustomerId, fetchCustomerData]);

  useFocusEffect(
    useCallback(() => {
      if (!isOffline && jobId) {
        refetch();
        const firstContractorAssignment = safeFirst(resolvedJobDetails?.contractorAssignmentInfo);
        const currentAssignedJobId = firstContractorAssignment?.jobAssignmentId;
        if (currentAssignedJobId) {
          jobAssignmentsDataRefetch();
        }
      }
    }, [isOffline, jobId, refetch, resolvedJobDetails, jobAssignmentsDataRefetch]),
  );

  const jobDetailsForUI = jobDetails || resolvedJobDetails;

  return {
    bottomSheetModalRef,
    isModalVisible,
    setIsModalVisible,
    selectedImage,
    imageArray,
    resolvedJobDetails: jobDetailsForUI,
    resolvedSite,
    handleImageClick,
    confirmDecline,
    handleAcceptJob,
    handleDeclineJob,
    updateJobStatus,
    updateJobStage,
    openModal,
    setOpenModal,
    jobAssignmentsData,
    customerData,
    inspectorsData,
    userImageUrl,
    isCurrentUserInspector: userDetails?.roles === 'inspector',
    loadingStates: {
      isOffline,
      mainLoading,
      loading: loading || jobDetailsLoading,
      updateJobLoading,
      updateJobAssignmentLoading,
      SendNotificationLoading,
      updateSimproJobLoading,
      customerDataLoader,
      inspectorDataLoader,
      userImageLoader,
      checklistLoading,
      updateJobNoteLoading
    },
    allInstallationType,
    allExternalLookups,
    checklistData,
    updateInspectorNotes,
    updateCustomerNotes,
    updateScheduledDate,
  };
};
