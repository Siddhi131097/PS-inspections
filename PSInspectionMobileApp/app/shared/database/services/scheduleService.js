import { database } from '../index';
import { Q } from '@nozbe/watermelondb';
import {safeFirst} from '../../utils/helper/safeArrayAccess';

/**
 * Convert GraphQL schedule data to WatermelonDB format
 */
const graphQLToScheduleData = graphQLSchedule => {
  const now = new Date();
  return {
    serverId: graphQLSchedule._id,
    jobId: graphQLSchedule.jobId || null,
    inspectorId: graphQLSchedule.inspectorId || null,
    status: graphQLSchedule.status || 'active',
    jobStage: graphQLSchedule.jobStage || null,
    externalCompanyId: graphQLSchedule.externalCompanyId || null,
    externalCostCenterId: graphQLSchedule.externalCostCenterId || null,
    externalInspectorId: graphQLSchedule.externalInspectorId || null,
    externalJobId: graphQLSchedule.externalJobId || null,
    externalScheduleId: graphQLSchedule.externalScheduleId || null,
    externalSectionId: graphQLSchedule.externalSectionId || null,
    schedulesArray: graphQLSchedule.schedules || [], // Will be automatically JSON stringified by @json decorator
    jobScheduleInfo: graphQLSchedule.jobScheduleInfo || null,
    // Sync metadata - must be timestamps (numbers)
    createdAt: graphQLSchedule.createdAt ? new Date(graphQLSchedule.createdAt).getTime() : now.getTime(),
    updatedAt: graphQLSchedule.updatedAt ? new Date(graphQLSchedule.updatedAt).getTime() : now.getTime(),
    syncedAt: now.getTime(),
    isDirty: false,
  };
};

const RAW_DATE_FIELDS = {
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  syncedAt: 'synced_at',
};

const setRawTimestamp = (record, column, value) => {
  const timestamp =
    value instanceof Date ? value.getTime() : typeof value === 'number' ? value : Date.now();
  record._setRaw(column, timestamp);
};

const assignScheduleFields = (record, data, {isNew = false} = {}) => {
  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined) return;
    if (RAW_DATE_FIELDS[key]) {
      if (!isNew && key === 'createdAt') return;
      setRawTimestamp(record, RAW_DATE_FIELDS[key], value);
      return;
    }
    if (typeof record[key] !== 'undefined') {
      record[key] = value;
    }
  });
};

/**
 * Insert or update schedules from GraphQL response
 * @param {Array} graphQLSchedules - Array of schedule objects from GraphQL
 * @param {Object} options - Options for the operation
 * @returns {Promise<Array>} Array of created/updated schedule records
 */
export const upsertSchedulesFromGraphQL = async (graphQLSchedules, options = {}) => {
  if (!graphQLSchedules || graphQLSchedules.length === 0) {
    return [];
  }

  const {batchSize = 50} = options;

  try {
    const schedules = [];
    
    // Process in batches for better performance
    for (let i = 0; i < graphQLSchedules.length; i += batchSize) {
      const batch = graphQLSchedules.slice(i, i + batchSize);
      
      await database.write(async () => {
        for (const graphQLSchedule of batch) {
          if (!graphQLSchedule?._id) {
            console.warn('Skipping schedule without _id:', graphQLSchedule);
            continue;
          }

          const scheduleData = graphQLToScheduleData(graphQLSchedule);
          
          const collection = database.collections.get('schedules');
          const existingSchedules = await collection
            .query(Q.where('server_id', graphQLSchedule._id))
            .fetch();
          const existingSchedule = safeFirst(existingSchedules);

          if (existingSchedule) {
            const updatedSchedule = await existingSchedule.update(schedule => {
              assignScheduleFields(
                schedule,
                {
                  ...scheduleData,
                  updatedAt: Date.now(),
                  syncedAt: Date.now(),
                  isDirty: false,
                },
                {isNew: false},
              );
            });
            schedules.push(updatedSchedule);
          } else {
            const newSchedule = await collection.create(schedule => {
              // Ensure all required date fields are set
              const scheduleDataWithDefaults = {
                ...scheduleData,
                createdAt: scheduleData.createdAt || Date.now(),
                updatedAt: scheduleData.updatedAt || Date.now(),
                syncedAt: scheduleData.syncedAt || Date.now(),
              };
              assignScheduleFields(schedule, scheduleDataWithDefaults, {isNew: true});
            });
            schedules.push(newSchedule);
          }
        }
      });
    }

    return schedules;
  } catch (error) {
    console.error('Error upserting schedules:', error);
    throw error;
  }
};

export const updateScheduleLocally = async (serverId, updates = {}) => {
  if (!serverId || !updates || Object.keys(updates).length === 0) {
    return;
  }

  try {
    const collection = database.collections.get('schedules');
    const existingSchedules = await collection.query(Q.where('server_id', serverId)).fetch();
    const schedule = safeFirst(existingSchedules);
    if (!schedule) return;

    await database.write(async () => {
      await schedule.update(record => {
        assignScheduleFields(
          record,
          {
            ...updates,
            updatedAt: updates.updatedAt || Date.now(),
          },
          { isNew: false },
        );
      });
    });
  } catch (error) {
    console.error('Error updating schedule locally:', error);
  }
};

/**
 * Get schedule by server ID
 */
export const getScheduleByServerId = async (serverId) => {
  try {
    const schedules = await database.collections
      .get('schedules')
      .query(Q.where('server_id', serverId))
      .fetch();
    return safeFirst(schedules) || null;
  } catch (error) {
    console.error('Error getting schedule:', error);
    return null;
  }
};

/**
 * Get schedules by job ID
 */
export const getSchedulesByJobId = async (jobId) => {
  try {
    const schedules = await database.collections
      .get('schedules')
      .query(Q.where('job_id', jobId))
      .fetch();
    return schedules;
  } catch (error) {
    console.error('Error getting schedules by job:', error);
    return [];
  }
};

/**
 * Get schedules by inspector ID
 */
export const getSchedulesByInspectorId = async (inspectorId) => {
  try {
    const schedules = await database.collections
      .get('schedules')
      .query(Q.where('inspector_id', inspectorId))
      .fetch();
    return schedules;
  } catch (error) {
    console.error('Error getting schedules by inspector:', error);
    return [];
  }
};

/**
 * Get schedules by status
 */
export const getSchedulesByStatus = async (status) => {
  try {
    const schedules = await database.collections
      .get('schedules')
      .query(Q.where('status', status))
      .fetch();
    return schedules;
  } catch (error) {
    console.error('Error getting schedules by status:', error);
    return [];
  }
};

/**
 * Get schedules by date range (based on schedule blocks)
 * Note: This requires checking the schedules_array JSON field
 */
export const getSchedulesByDateRange = async (startDate, endDate) => {
  try {
    // WatermelonDB doesn't support querying JSON fields directly
    // So we fetch all schedules and filter in memory
    // For better performance, consider adding date columns to the schema
    const allSchedules = await database.collections
      .get('schedules')
      .query()
      .fetch();
    
    const startDateTime = new Date(startDate).getTime();
    const endDateTime = new Date(endDate).getTime();
    
    const filtered = allSchedules.filter(schedule => {
      const schedulesArray = schedule.schedulesArray || [];
      return schedulesArray.some(block => {
        const blockStart = block.startDateTime 
          ? new Date(block.startDateTime).getTime() 
          : null;
        const blockEnd = block.endDateTime 
          ? new Date(block.endDateTime).getTime() 
          : null;
        
        if (!blockStart) return false;
        
        // Check if schedule overlaps with date range
        return (
          (blockStart >= startDateTime && blockStart <= endDateTime) ||
          (blockEnd >= startDateTime && blockEnd <= endDateTime) ||
          (blockStart <= startDateTime && blockEnd >= endDateTime)
        );
      });
    });
    
    return filtered;
  } catch (error) {
    console.error('Error getting schedules by date range:', error);
    return [];
  }
};

/**
 * Get schedules by multiple filters
 */
export const getSchedulesByFilters = async (filters = {}) => {
  try {
    const {
      jobId,
      inspectorId,
      status,
      statusIn,
      jobStage,
      jobStageIn,
      startDate,
      endDate,
      limit,
      offset = 0,
    } = filters;

    let query = database.collections.get('schedules').query();

    // Apply filters
    if (jobId) {
      query = query.extend(Q.where('job_id', jobId));
    }
    
    if (inspectorId) {
      query = query.extend(Q.where('inspector_id', inspectorId));
    }
    
    if (status) {
      query = query.extend(Q.where('status', status));
    }
    
    if (statusIn && Array.isArray(statusIn)) {
      query = query.extend(Q.where('status', Q.oneOf(statusIn)));
    }
    
    if (jobStage) {
      query = query.extend(Q.where('job_stage', jobStage));
    }
    
    if (jobStageIn && Array.isArray(jobStageIn)) {
      query = query.extend(Q.where('job_stage', Q.oneOf(jobStageIn)));
    }

    // Apply pagination
    if (offset > 0) {
      query = query.extend(Q.skip(offset));
    }
    
    if (limit) {
      query = query.extend(Q.take(limit));
    }

    // Sort by updated_at
    query = query.extend(Q.sortBy('updated_at', Q.desc));

    let schedules = await query.fetch();
    
    // Filter by date range if provided (requires in-memory filtering)
    if (startDate && endDate) {
      const startDateTime = new Date(startDate).getTime();
      const endDateTime = new Date(endDate).getTime();
      
      schedules = schedules.filter(schedule => {
        const schedulesArray = schedule.schedulesArray || [];
        return schedulesArray.some(block => {
          const blockStart = block.startDateTime 
            ? new Date(block.startDateTime).getTime() 
            : null;
          const blockEnd = block.endDateTime 
            ? new Date(block.endDateTime).getTime() 
            : null;
          
          if (!blockStart) return false;
          
          return (
            (blockStart >= startDateTime && blockStart <= endDateTime) ||
            (blockEnd >= startDateTime && blockEnd <= endDateTime) ||
            (blockStart <= startDateTime && blockEnd >= endDateTime)
          );
        });
      });
    }

    return schedules;
  } catch (error) {
    console.error('Error getting schedules by filters:', error);
    return [];
  }
};

/**
 * Get all schedules (use with caution for large datasets)
 */
export const getAllSchedules = async () => {
  try {
    const schedules = await database.collections.get('schedules').query().fetch();
    return schedules;
  } catch (error) {
    console.error('Error getting all schedules:', error);
    return [];
  }
};

/**
 * Delete schedule by server ID
 */
export const deleteSchedule = async (serverId) => {
  try {
    const schedule = await getScheduleByServerId(serverId);
    if (schedule) {
      await database.write(async () => {
        await schedule.markAsDeleted();
      });
    }
  } catch (error) {
    console.error('Error deleting schedule:', error);
    throw error;
  }
};

/**
 * Mark schedule as dirty (has local changes)
 */
export const markScheduleAsDirty = async (serverId) => {
  try {
    const schedule = await getScheduleByServerId(serverId);
    if (schedule) {
      await database.write(async () => {
        await schedule.update(s => {
          s.isDirty = true;
          s.updatedAt = Date.now();
        });
      });
    }
  } catch (error) {
    console.error('Error marking schedule as dirty:', error);
    throw error;
  }
};

/**
 * Clear all schedules (use with caution)
 */
export const clearAllSchedules = async () => {
  try {
    await database.write(async () => {
      const schedules = await database.collections.get('schedules').query().fetch();
      await Promise.all(schedules.map(schedule => schedule.markAsDeleted()));
    });
  } catch (error) {
    console.error('Error clearing schedules:', error);
    throw error;
  }
};

