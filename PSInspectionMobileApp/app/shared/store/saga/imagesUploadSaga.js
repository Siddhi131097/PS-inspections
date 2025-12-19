import { put, select, takeLatest, call, takeEvery } from 'redux-saga/effects';
import NetInfo from '@react-native-community/netinfo';
import { eventChannel } from 'redux-saga';
import AsyncStorage from '@react-native-async-storage/async-storage';
import JobCompletionServices from '../../utils/helper/JobCompletionServices';
import { markJobUploaded, markJobProcessing, unmarkJobProcessing, incrementRetryCount, removeJobAfterMaxRetries, updateJobData } from '../slices/jobUploadQueueSlice';
import { clearAllUploads } from '../slices/jobCompletionImagesSlice';
import { resetForm } from '../slices/jobCompletionChecklistSlice';
import { setManualOffline } from '../slices/manualOfflineSlice';
import Client from '../../graphQl/apolloClient';
import AllGraphqlConstant from '../../graphQl/allGraphQlConstants';
import { upsertJobsFromGraphQL } from '../../database/services/jobService';
import JobCompletionBackgroundWorker from '../../utils/helper/JobCompletionBackgroundWorker';

const MAX_JOB_UPLOAD_RETRIES = 3;

// Flag to prevent concurrent execution of handleNetworkReconnect
let isProcessingReconnect = false;

// --- STEP 1: Listen to network reconnect ---
function netInfoChannel() {
  return eventChannel((emit) => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (state.isConnected) emit(true);
    });
    return unsubscribe;
  });
}

// --- STEP 2: Handle job uploads ---
function* handleNetworkReconnect() {
  // Prevent concurrent execution - if already processing, skip
  if (isProcessingReconnect) {
    
    return;
  }

  isProcessingReconnect = true;

  try {
    const isManualOffline = yield select((state) => state.manualOffline?.isManualOffline);
    if (isManualOffline) {
      return;
    }

    // Check network state before processing
    const netState = yield call(NetInfo.fetch);
    if (!netState?.isConnected) {
      return;
    }

    const pendingJobs = yield select((state) => state.jobUploadQueue.pending);
    const processingJobs = yield select((state) => state.jobUploadQueue.processing);
   
    if (!pendingJobs || Object.keys(pendingJobs)?.length === 0) {
      return;
    }

    // Process jobs sequentially to avoid race conditions
    for (const [jobId, jobPayload] of Object.entries(pendingJobs)) {
    
    // CRITICAL: Double-check pattern to prevent race conditions
    // Re-check processing state right before marking (handles concurrent calls)
    const currentProcessingJobs = yield select((state) => state.jobUploadQueue.processing);
    if (currentProcessingJobs?.[jobId]) {
      continue;
    }

    // Mark job as processing IMMEDIATELY to prevent other concurrent calls from processing it
    yield put(markJobProcessing({ jobId }));

    // Verify the job is still in pending (might have been removed by another process)
    const currentPendingJobs = yield select((state) => state.jobUploadQueue.pending);
    if (!currentPendingJobs?.[jobId]) {
      yield put(unmarkJobProcessing({ jobId }));
      continue;
    }

    let { checklistData, photoData, jobData, retryCount = 0 } = jobPayload;
    
    // Check if max retries exceeded
    if (retryCount >= MAX_JOB_UPLOAD_RETRIES) {
      yield put(removeJobAfterMaxRetries({ jobId }));
      yield put(unmarkJobProcessing({ jobId }));
      continue;
    }

    // Check if jobData is missing externalJobId or _id, fetch if needed
    const hasJobId = jobData?.externalJobId;
    if (!hasJobId && jobId) {
      try {
        const { data } = yield call(Client.query, {
          query: AllGraphqlConstant.GET_JOB_BY_ID,
          variables: { id: jobId },
          fetchPolicy: 'network-only',
        });

        const fetchedJob = data?.getjobs?.jobs;
        if (fetchedJob) {
          // Update jobData with fetched data
          jobData = fetchedJob;
          
          // Update the jobData in the queue
          yield put(updateJobData({ jobId, jobData }));
          
          // Store in WatermelonDB
          yield call(upsertJobsFromGraphQL, [fetchedJob]);
        } else {
          throw new Error('Job data not found');
        }
      } catch (fetchError) {
        // If fetch fails, increment retry and continue to next job
        yield put(incrementRetryCount({ jobId }));
        yield put(unmarkJobProcessing({ jobId }));
        continue;
      }
    }

    try {
      const userId = yield call(AsyncStorage.getItem, 'userId');
      const token = yield call(AsyncStorage.getItem, 'userToken');

      if (!userId || !token) {
        throw new Error('Missing userId or token');
      }

      // 🌐 Call master API
      const result = yield call(JobCompletionServices.handleJobCompletion, {
        checklistData,
        photoData,
        jobData,
        userId,
        token,
      });

      if (result?.backgroundTask) {
        yield call([JobCompletionBackgroundWorker, JobCompletionBackgroundWorker.enqueueTask], result.backgroundTask);
      }

      // Clear all photos from jobCompletionImages
      yield put(clearAllUploads({ jobId }));
      
      // Clear checklist data from jobCompletionChecklist
      yield put(resetForm({ jobId }));

      // ✅ Mark job as uploaded (removes from jobUploadQueue)
      yield put(markJobUploaded({ jobId }));
      
    } catch (e) {

      // Increment retry count
      yield put(incrementRetryCount({ jobId }));
      
      // Check if we should remove after max retries
      const updatedPendingJobs = yield select((state) => state.jobUploadQueue.pending);
      const updatedJob = updatedPendingJobs?.[jobId];
      if (updatedJob?.retryCount >= MAX_JOB_UPLOAD_RETRIES) {
        yield put(removeJobAfterMaxRetries({ jobId }));
      }
      
      // Unmark processing on error so it can be retried
      yield put(unmarkJobProcessing({ jobId }));
    }
    }
  } finally {
    // Always reset the flag when done
    isProcessingReconnect = false;
  }
}

function* handleManualOfflineChange(action) {
  const goingOnline = action?.payload === false;
  if (!goingOnline) {
    return;
  }

  // Wait a bit for state to settle
  yield call(() => new Promise(resolve => setTimeout(resolve, 500)));
  
  const netState = yield call(NetInfo.fetch);
  const isManualOffline = yield select((state) => state.manualOffline?.isManualOffline);
  
  if (netState?.isConnected && !isManualOffline) {
    yield call(handleNetworkReconnect);
  } else {
    
  }
}

// --- STEP 3: Watcher saga ---
export function* watchNetworkReconnect() {
  // Clear any stuck processing jobs on startup (jobs marked as processing but not in pending)
  const state = yield select();
  const processingJobs = state?.jobUploadQueue?.processing || {};
  const pendingJobs = state?.jobUploadQueue?.pending || {};
  
  for (const jobId of Object.keys(processingJobs)) {
    if (!pendingJobs[jobId]) {
      
      yield put(unmarkJobProcessing({ jobId }));
    }
  }

  // Run once on startup if we're already online
  const netState = yield call(NetInfo.fetch);
  const isManualOffline = yield select((state) => state.manualOffline?.isManualOffline);
  
  if (netState?.isConnected && !isManualOffline) {
    yield call(handleNetworkReconnect);
  }

  // Then subscribe to connectivity changes
  // Use takeEvery instead of takeLatest to process all network events
  const channel = yield call(netInfoChannel);
  yield takeEvery(channel, handleNetworkReconnect);
  yield takeEvery(setManualOffline.type, handleManualOfflineChange);
}