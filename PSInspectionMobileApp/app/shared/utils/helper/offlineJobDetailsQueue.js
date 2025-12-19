import Client from '../../graphQl/apolloClient';
import AllGraphqlConstant from '../../graphQl/allGraphQlConstants';
import JobUpdateService from './JobUpdateService';
import { updateJobLocally } from '../../database/services/jobService';
import { updateScheduleLocally } from '../../database/services/scheduleService';
import store from '../../store/store';
import authApi from '../../api/authServices';
import simproApi from '../../api/simproServices';
import {
  queueJobDetailUpdate as queueJobDetailUpdateAction,
  clearJobDetailUpdateQueue,
  markJobDetailUpdateProcessing,
  markJobDetailUpdateSuccess,
  markJobDetailUpdateFailure,
} from '../../store/slices/jobDetailUpdateQueueSlice';

const MAX_DETAIL_UPDATE_RETRIES = 3;

export const queueJobDetailUpdate = async (update) => {
  if (!update?.jobId || !update?.type) return;
  store.dispatch(
    queueJobDetailUpdateAction({
      ...update,
      queuedAt: Date.now(),
    }),
  );
};

export const clearJobDetailQueue = async () => {
  store.dispatch(clearJobDetailUpdateQueue());
};

export const syncOfflineJobDetailsUpdates = async () => {
  const state = store.getState();
  const pending = state?.jobDetailUpdateQueue?.pending || {};
  const processing = state?.jobDetailUpdateQueue?.processing || {};

  const entries = Object.entries(pending);
  if (!entries.length) {
    return;
  }

  for (const [queueId, entry] of entries) {
    if (processing?.[queueId]) {
      continue;
    }

    store.dispatch(markJobDetailUpdateProcessing({ queueId }));

    try {
      await processQueuedEntry(entry);
      store.dispatch(markJobDetailUpdateSuccess({ queueId }));
    } catch (error) {
      console.error('Error syncing job detail update:', error);
      store.dispatch(
        markJobDetailUpdateFailure({ queueId, maxRetries: MAX_DETAIL_UPDATE_RETRIES }),
      );
    }
  }
};

const processQueuedEntry = async (entry) => {
  switch (entry.type) {
    case 'status':
      await processStatusUpdate(entry);
      break;
    case 'inspectorNote':
      await processInspectorNoteUpdate(entry);
      break;
    case 'scheduleDate':
      await processScheduleDateUpdate(entry);
      break;
    default:
      throw new Error(`Unknown offline job update type: ${entry.type}`);
  }
};

const processStatusUpdate = async (entry) => {
  const { jobId, payload } = entry;
  if (!jobId || !payload?.statusId) return;

  await JobUpdateService.updateSimproJob({
    jobID: payload.externalJobId,
    body: { Status: payload.statusId },
  });

  await Client.mutate({
    mutation: AllGraphqlConstant.UPDATE_JOB_MUTATION,
    variables: {
      id: jobId,
      updates: {
        status_UPDATE: {
          ID: payload.statusId,
          Name: payload.statusName,
        },
      },
    },
  });

  await updateJobLocally(jobId, {
    status: {
      ID: payload.statusId,
      Name: payload.statusName,
    },
    isDirty: false,
    syncedAt: Date.now(),
  });
};

const processInspectorNoteUpdate = async (entry) => {
  const { jobId, payload } = entry;
  if (!jobId) return;

  await Client.mutate({
    mutation: AllGraphqlConstant.UPDATE_JOB_MUTATION,
    variables: {
      id: jobId,
      updates: {
        inspectorNotes: payload?.note ?? '',
      },
    },
  });

  await store
    .dispatch(
      authApi.endpoints.updateJobNote.initiate({
        jobId,
        note: payload?.note ?? '',
        noteFor: payload?.noteFor || 'inspector',
      }),
    )
    .unwrap();

  await updateJobLocally(jobId, {
    inspectorNotes: payload?.note ?? '',
    isDirty: false,
    syncedAt: Date.now(),
  });
};

const processScheduleDateUpdate = async (entry) => {
  const { jobId, payload } = entry;
  if (!jobId || !payload?.jobID) return;

  await store
    .dispatch(
      simproApi.endpoints.updateJobScheduleDate.initiate({
        jobID: payload.jobID,
        sectionID: payload.sectionID,
        costCenterID: payload.costCenterID,
        scheduleID: payload.scheduleID,
        body: { Date: payload.formattedDate },
      }),
    )
    .unwrap();

  if (payload.updatedJobScheduleInfo) {
    await updateJobLocally(jobId, {
      jobScheduleInfo: payload.updatedJobScheduleInfo,
      isDirty: false,
      syncedAt: Date.now(),
    });
  }

  if (payload.scheduleServerId) {
    await updateScheduleLocally(payload.scheduleServerId, {
      schedulesArray: payload.updatedSchedulesArray,
      jobScheduleInfo: payload.updatedScheduleInfo,
      isDirty: false,
      syncedAt: Date.now(),
    });
  }
};

