import AsyncStorage from '@react-native-async-storage/async-storage';
import BackgroundActions from 'react-native-background-actions';
import {convertRemoteFileToBase64} from './function';
import JobCompletionServices from './JobCompletionServices';
import store from '../../store/store';
import {
  clearBackgroundTask,
  markBackgroundTaskStatus,
  updateBackgroundTaskProgress,
  upsertBackgroundTask,
} from '../../store/slices/jobCompletionBackgroundSlice';
import NetInfo from '@react-native-community/netinfo';

const STORAGE_KEY = 'job_completion_background_queue_v1';
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 15000;
const WAIT_FOR_NETWORK_INTERVAL = 5000;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

class JobCompletionBackgroundWorker {
  static isRunning = false;

  static async fetchQueue() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      return JSON.parse(raw);
    } catch (error) {
      
      return [];
    }
  }

  static getManualOfflineState() {
    return Boolean(store.getState()?.manualOffline?.isManualOffline);
  }

  static async isOnline() {
    const netState = await NetInfo.fetch();
    return Boolean(netState?.isConnected && !this.getManualOfflineState());
  }

  static async waitUntilCanUpload() {
    if (await this.isOnline()) {
      return;
    }

    while (true) {
      const manualOffline = this.getManualOfflineState();
      const netState = await NetInfo.fetch();
      if (netState?.isConnected && !manualOffline) {
        return;
      }
      await sleep(WAIT_FOR_NETWORK_INTERVAL);
    }
  }

  static async persistQueue(queue) {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
    } catch (error) {
      
    }
  }

  static async updateQueueEntry(index, entry) {
    const queue = await this.fetchQueue();
    if (!queue[index]) {
      return;
    }
    queue[index] = entry;
    await this.persistQueue(queue);
  }

  static async removeQueueEntry(index) {
    const queue = await this.fetchQueue();
    if (!queue[index]) {
      return;
    }
    queue.splice(index, 1);
    await this.persistQueue(queue);
  }

  static async enqueueTask(taskPayload) {
    if (!taskPayload) {
      return;
    }

    const uploads = taskPayload.uploads || [];
    const statusOnly = Boolean(taskPayload.statusOnly);
    if (!uploads.length && !statusOnly) {
      return;
    }

    const queue = await this.fetchQueue();
    const normalizedTask = {
      id: taskPayload.id || `${taskPayload.jobId}-${Date.now()}`,
      jobId: taskPayload.jobId,
      jobName: taskPayload.jobName,
      jobMeta: taskPayload.jobMeta,
      folderResponse: taskPayload.folderResponse,
      uploads,
      processed: Math.min(taskPayload.processed || 0, uploads.length),
      retryCount: taskPayload.retryCount || 0,
      statusOnly,
    };

    queue.push(normalizedTask);
    await this.persistQueue(queue);

    store.dispatch(
      upsertBackgroundTask({
        jobId: normalizedTask.jobId,
        task: {
          jobName: normalizedTask.jobName,
          totalFiles: normalizedTask.uploads.length,
          processedFiles: normalizedTask.processed,
          status: 'pending',
          lastError: null,
          retryCount: normalizedTask.retryCount,
          statusOnly: normalizedTask.statusOnly,
        },
      }),
    );

    await this.start();
  }

  static async resumePendingTasks() {
    const queue = await this.fetchQueue();
    
    queue.forEach(task => {
      store.dispatch(
        upsertBackgroundTask({
          jobId: task.jobId,
          task: {
            jobName: task.jobName,
            totalFiles: task.uploads?.length || 0,
            processedFiles: task.processed || 0,
            status: 'pending',
            retryCount: task.retryCount || 0,
            lastError: null,
            statusOnly: task.statusOnly,
          },
        }),
      );
    });

    if (queue.length > 0) {
      await this.start();
    }
  }

  static async start() {
    if (this.isRunning) {
      return;
    }

    const queue = await this.fetchQueue();
    if (!queue.length) {
      return;
    }

    const options = {
      taskName: 'SimproUpload',
      taskTitle: 'Uploading job completion media',
      taskDesc: 'Processing inspection files in the background',
      taskIcon: {
        name: 'ic_launcher',
        type: 'mipmap',
      },
      color: '#FF00FF',
      parameters: {},
      linkingURI: 'psinspection://JobCompletionSummary',
    };

    this.isRunning = true;

    const queuePromise = this.processQueue().finally(() => {
      this.isRunning = false;
    });

    try {
      await BackgroundActions.start(async () => queuePromise, options);
    } catch (error) {
      
    }

    try {
      await queuePromise;
    } catch (runnerError) {
      
    }
  }

  static async processQueue() {
    while (true) {
      const queue = await this.fetchQueue();
      
      if (!queue.length) {
        break;
      }

      const activeTask = queue[0];
      

      try {
        await this.processTask(activeTask);
        await this.removeQueueEntry(0);
        store.dispatch(clearBackgroundTask({jobId: activeTask.jobId}));
      } catch (error) {
        const online = await this.isOnline();
        
        if (!online) {
          store.dispatch(
            markBackgroundTaskStatus({
              jobId: activeTask.jobId,
              status: 'waiting',
              lastError: 'Waiting for connection to resume upload.',
              retryCount: activeTask.retryCount || 0,
            }),
          );
          await this.waitUntilCanUpload();
          continue;
        }

        const attempts = (activeTask.retryCount || 0) + 1;
        const message =
          error?.response?.data?.message ||
          error?.message ||
          'Upload failed. Retrying soon.';

        store.dispatch(
          markBackgroundTaskStatus({
            jobId: activeTask.jobId,
            status: attempts >= MAX_RETRIES ? 'failed' : 'retrying',
            lastError: message,
            retryCount: attempts,
          }),
        );

        if (attempts >= MAX_RETRIES) {
          await this.removeQueueEntry(0);
          continue;
        }

        await this.updateQueueEntry(0, {...activeTask, retryCount: attempts});
        await sleep(RETRY_DELAY_MS);
      }
    }

    try {
      await BackgroundActions.stop();
    } catch (error) {}
  }

  static async processTask(task) {
    
    if (!task) {
      return;
    }

    const jobID = task.jobMeta?.externalJobId;
    
    if (!jobID) {
      throw new Error('Missing external job identifier');
    }

    store.dispatch(markBackgroundTaskStatus({jobId: task.jobId, status: 'running'}));

    const uploads = Array.isArray(task.uploads) ? task.uploads : [];
    
    let processed = Math.min(task.processed || 0, uploads.length);
    
    const total = uploads.length;
    
    let currentTask = {...task, uploads};
    

    await this.waitUntilCanUpload();

    for (let i = processed; i < total; i += 1) {
      await this.waitUntilCanUpload();
      const uploadData = currentTask.uploads[i];
      const base64Data = await convertRemoteFileToBase64(uploadData.location);
      
      if (!base64Data) {
        throw new Error(`Unable to load file ${uploadData.originalFileName}`);
      }

      const responseBody = {
        Filename: `${uploadData.category}/${uploadData.originalFileName}`,
        Folder: currentTask.folderResponse?.ID,
        Base64Data: base64Data,
      };

      await JobCompletionServices.createAttachmentSimpro({
        jobID,
        responseBody,
      });

      processed += 1;
      currentTask = {...currentTask, processed};
      await this.updateQueueEntry(0, currentTask);
      store.dispatch(
        updateBackgroundTaskProgress({jobId: task.jobId, processedFiles: processed}),
      );

      if (BackgroundActions.updateNotification) {
        try {
          await BackgroundActions.updateNotification({
            taskDesc: `Uploading ${processed}/${total} files...`,
          });
        } catch (error) {}
      }
    }

    await this.waitUntilCanUpload();
    await JobCompletionServices.updateJobDetails(currentTask.jobMeta);
    store.dispatch(markBackgroundTaskStatus({jobId: task.jobId, status: 'completed'}));
  }
}

export default JobCompletionBackgroundWorker;
