import { database } from '../index';
import { Q } from '@nozbe/watermelondb';
import {safeFirst} from '../../utils/helper/safeArrayAccess';

/**
 * Get or create job completion data record
 */
const getOrCreateJobCompletionData = async (jobId) => {
  try {
    const collection = database.collections.get('job_completion_data');
    const existing = await collection
      .query(Q.where('job_id', jobId))
      .fetch();
    
    if (existing.length > 0) {
      return safeFirst(existing);
    }

    // Create new record
    const now = Date.now();
    return await database.write(async () => {
      return await collection.create((record) => {
        record.jobId = jobId;
        record.completionId = null;
        record.completionMedia = null;
        record.checklistData = null;
        record.isDirty = false;
        record._setRaw('synced_at', now);
        record._setRaw('created_at', now);
        record._setRaw('updated_at', now);
      });
    });
  } catch (error) {
    console.error('Error getting/creating job completion data:', error);
    throw error;
  }
};

/**
 * Store job media data
 */
export const storeJobMedia = async (jobId, mediaData) => {
  try {
    const record = await getOrCreateJobCompletionData(jobId);
    
    await database.write(async () => {
      await record.update((r) => {
        r.completionMedia = mediaData;
        r._setRaw('updated_at', Date.now());
      });
    });
  } catch (error) {
    console.error('Error storing job media:', error);
  }
};

/**
 * Get job media data
 */
export const getJobMedia = async (jobId) => {
  try {
    const collection = database.collections.get('job_completion_data');
    const records = await collection
      .query(Q.where('job_id', jobId))
      .fetch();
    
    if (records.length > 0) {
      const firstRecord = safeFirst(records);
      return firstRecord?.completionMedia || null;
    }
    return null;
  } catch (error) {
    console.error('Error getting job media:', error);
    return null;
  }
};

/**
 * Store job completion ID
 */
export const storeJobCompletionId = async (jobId, completionId) => {
  try {
    const record = await getOrCreateJobCompletionData(jobId);
    
    await database.write(async () => {
      await record.update((r) => {
        r.completionId = completionId;
        r._setRaw('updated_at', Date.now());
      });
    });
  } catch (error) {
    console.error('Error storing job completion ID:', error);
  }
};

/**
 * Get job completion ID
 */
export const getJobCompletionId = async (jobId) => {
  try {
    const collection = database.collections.get('job_completion_data');
    const records = await collection
      .query(Q.where('job_id', jobId))
      .fetch();
    
    if (records.length > 0) {
      const firstRecord = safeFirst(records);
      return firstRecord?.completionId || null;
    }
    return null;
  } catch (error) {
    console.error('Error getting job completion ID:', error);
    return null;
  }
};

/**
 * Store job checklist data
 */
export const storeJobChecklist = async (completionId, checklistData) => {
  try {
    // Find job completion data by completion ID
    const collection = database.collections.get('job_completion_data');
    const allRecords = await collection.query().fetch();
    const record = allRecords.find((r) => r.completionId === completionId);
    
    if (record) {
      await database.write(async () => {
        await record.update((r) => {
          r.checklistData = checklistData;
          r._setRaw('updated_at', Date.now());
        });
      });
    } else {
      console.warn('Job completion data not found for completionId:', completionId);
    }
  } catch (error) {
    console.error('Error storing job checklist:', error);
  }
};

/**
 * Get job checklist data
 */
export const getJobChecklist = async (completionId) => {
  try {
    const collection = database.collections.get('job_completion_data');
    const allRecords = await collection.query().fetch();
    const record = allRecords.find((r) => r.completionId === completionId);
    
    if (record) {
      return record.checklistData || null;
    }
    return null;
  } catch (error) {
    console.error('Error getting job checklist:', error);
    return null;
  }
};

/**
 * Get all job completion data for a job
 */
export const getJobCompletionData = async (jobId) => {
  try {
    const collection = database.collections.get('job_completion_data');
    const records = await collection
      .query(Q.where('job_id', jobId))
      .fetch();
    
    if (records.length > 0) {
      const record = safeFirst(records);
      return {
        jobId: record.jobId,
        completionId: record.completionId,
        completionMedia: record.completionMedia,
        checklistData: record.checklistData,
      };
    }
    return null;
  } catch (error) {
    console.error('Error getting job completion data:', error);
    return null;
  }
};

/**
 * Delete job completion data
 */
export const deleteJobCompletionData = async (jobId) => {
  try {
    const collection = database.collections.get('job_completion_data');
    const records = await collection
      .query(Q.where('job_id', jobId))
      .fetch();
    
    if (records.length > 0) {
      const firstRecord = safeFirst(records);
      if (firstRecord) {
        await database.write(async () => {
          await firstRecord.markAsDeleted();
        });
      }
    }
  } catch (error) {
    console.error('Error deleting job completion data:', error);
  }
};
