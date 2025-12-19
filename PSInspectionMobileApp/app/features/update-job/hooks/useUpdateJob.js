import {useEffect, useRef, useState} from 'react';
import {useToast} from 'react-native-toast-notifications';
import {ApolloError, useQuery} from '@apollo/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AllGraphqlConstant from '../../../shared/graphQl/allGraphQlConstants';
import {useDispatch, useSelector} from 'react-redux';
import NetInfo from '@react-native-community/netinfo';
import JobUpdateService from '../../../shared/utils/helper/JobUpdateService';
import {useSendNotificationMutation} from '../../../shared/api/authServices';
import moment from 'moment';
import { queueJobUpdate } from '../../../shared/store/slices/jobUpdateQueueSlice';

const JOB_CACHE_KEY = id => `job_${id}`;
const JOB_MEDIA_CACHE_KEY = id => `job_media_${id}`;

export default function useUpdateJob(jobId, navigation) {
  const toast = useToast();
  const dispatch = useDispatch();
  const originalMediaIdsRef = useRef([]);
  const originalMediaKeysRef = useRef([]);
  const {rawTranslations, appLanguage} = useSelector(state => state.translation);
  const userDetails = useSelector(state => state.users.userDetails);
  const translations = rawTranslations[appLanguage];

  const [isOffline, setIsOffline] = useState(false);
  const [jobData, setJobData] = useState({});
  const [jobMedia, setJobMedia] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sendNotification, {isLoading: SendNotificationLoading}] = useSendNotificationMutation(); // TODO: Uncomment when notifications are needed

  const isCurrentUserInspector = userDetails?.roles === 'inspector' || userDetails?.roles === 'admin';

  /**
   * ✅ Load Job Data and Media from Cache Persist
   */
  const loadFromCache = async () => {
    try {
      const cachedJobData = await AsyncStorage.getItem(JOB_CACHE_KEY(jobId));
      if (cachedJobData) {
        setJobData(JSON.parse(cachedJobData));
      }

      setIsLoading(false);
    } catch (error) {}
  };

  /**
   * 🌐 Fetch Job Data and Media from Apollo Client
   */
  const {loading: jobDataLoading, refetch: refetchJobData} = useQuery(AllGraphqlConstant.GET_JOB_BY_ID, {
    variables: {id: jobId},
    skip: !jobId || isOffline, // 🚀 Skip query if offline
    onCompleted: async data => {
      setJobData(data);
      await AsyncStorage.setItem(JOB_CACHE_KEY(jobId), JSON.stringify(data));
      setIsLoading(false);
    },
  });

   const {
     data: simproCustomFieldss,
     loading: customFieldLoading,
     refetch: refetchSimproCsutomFields,
   } = useQuery(AllGraphqlConstant.GET_ALL_SIMPRO_CUSTOM_FIELDS, {
     variables: {
       fieldKeyIn: ['installationType', 'installationAddOnType'],
     },
     skip: isOffline,
   });

  const {loading: jobMediaLoading, refetch: refetchJobMedia} = useQuery(AllGraphqlConstant.GET_JOB_MEDIA_QUERY, {
    variables: {jobId},
    skip: !jobId || isOffline, // 🚀 Skip query if offline
    onCompleted: async data => {
      setJobMedia(data);
      await AsyncStorage.setItem(JOB_MEDIA_CACHE_KEY(jobId), JSON.stringify(data));
    },
  });

  const isLoadingFinal = [jobDataLoading, jobMediaLoading, isLoading, SendNotificationLoading].some(Boolean);

  /**
   * ✅ Store Offline Update
   */
  const storeOfflineUpdate = payload => {
    dispatch(queueJobUpdate(payload));
    toast.show('Your changes are stored. They will sync when you are back online.', {
      type: 'success',
      placement: 'top',
    });
    navigation.reset({
      index: 0,
      routes: [{name: 'HomeTab', params: {screen: 'Home'}}],
    });
  };

  /**
   * ✅ Submit Logic (Online / Offline Handling)
   */
  const onSubmit = async data => {
    try {
      if (isOffline) {
        const jobPayload = {
          jobId,
          data,
          originalMediaIds: Array.isArray(originalMediaIdsRef?.current)
            ? [...originalMediaIdsRef.current]
            : [],
          originalMediaKeys: Array.isArray(originalMediaKeysRef?.current)
            ? [...originalMediaKeysRef.current]
            : [],
          jobData: jobData?.getjobs?.jobs || null,
          jobMedia,
          simproCustomFields: simproCustomFieldss?.allsimproCustomFieldss?.simproCustomFieldss || [],
        };
        storeOfflineUpdate(jobPayload);
      } else {
        setIsLoading(true);
        const newDate = new Date(data?.inspectionCompletionTime);
        const oldDate = new Date(moment(jobData?.getjobs?.jobs?.dueDate, 'MM/DD/YYYY HH:mm:ss')?.toISOString());
        if (isCurrentUserInspector) {
          // ✅ Call JobUpdateService to handle the update
          await JobUpdateService.handleUpdateJob(
            data,
            jobId,
            originalMediaIdsRef,
            originalMediaKeysRef,
            navigation,
            jobData?.getjobs?.jobs,
            jobMedia,
            simproCustomFieldss?.allsimproCustomFieldss?.simproCustomFieldss
          );
          // ✅ After sync, refresh Apollo Cache
          await Promise.all([refetchJobData(), refetchJobMedia()]);
          // toast.show(translations.jobUpdated, { type: 'success', placement: 'top' });
          if (userDetails?.roles === 'admin') {
            const payload = {notificationFor: 'job', data: {notificationName: 'jobUpdationFromAdmin', jobId: jobId}};
            // await sendNotification(payload).unwrap();
          }

          if (userDetails?.roles === 'inspector') {
            const payload = {notificationFor: 'job', data: {notificationName: 'jobStatusChanges', jobId: jobId}};
            // await sendNotification(payload).unwrap();
          }
          setIsLoading(false);
          navigation.reset({
            index: 0,
            routes: [{name: 'HomeTab', params: {screen: 'JobDetails', params: {jobId: jobId}}}],
          });
        } else {
          // ✅ Call JobUpdateService to handle the update
          const {siteId, externalSiteId} = await JobUpdateService.handleUpdateJob(
            data,
            jobId,
            originalMediaIdsRef,
            originalMediaKeysRef,
            navigation,
            jobData?.getjobs?.jobs,
            jobMedia,
            simproCustomFieldss?.allsimproCustomFieldss?.simproCustomFieldss
          );

          // ✅ After sync, refresh Apollo Cache
          await Promise.all([refetchJobData(), refetchJobMedia()]);
          // toast.show(translations.jobUpdated, { type: 'success', placement: 'top' });
          if (newDate > oldDate) {
            const payload = {
              notificationFor: 'job',
              data: {notificationName: 'dueDateUpdationByCustomer', jobId: jobId},
            };
            // await sendNotification(payload).unwrap();
          } else {
            const payload = {notificationFor: 'job', data: {notificationName: 'jobUpdation', jobId: jobId}};
            // await sendNotification(payload).unwrap();
          }
          navigation.navigate('SiteList', {jobId, siteId, externalSiteId});
          setIsLoading(false);
        }
      }
    } catch (error) {
      setIsLoading(false);
      toast.show(error instanceof ApolloError ? error.message : 'Failed', {type: 'danger', placement: 'top'});
    }
  };

  /**
   * 🌐 Network Listener
   */
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOffline(!state.isConnected);

      if (!state.isConnected) {
        loadFromCache();
      }
    });

    return () => unsubscribe();
  }, []);

  /**
   * 🚀 Initial Load (if offline, load from cache)
   */
  useEffect(() => {
    if (isOffline) {
      loadFromCache();
    }
  }, [isOffline]);

  return {
    jobData,
    jobMedia,
    isLoading: isLoadingFinal,
    originalMediaIdsRef,
    originalMediaKeysRef,
    onSubmit,
  };
}
