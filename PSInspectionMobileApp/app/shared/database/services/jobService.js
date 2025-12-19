import { database } from '../index';
import { Q } from '@nozbe/watermelondb';
import {safeFirst} from '../../utils/helper/safeArrayAccess';

/**
 * Convert GraphQL job data to WatermelonDB format
 */
const graphQLToJobData = (graphQLJob) => {
  const now = new Date();
  return {
    serverId: graphQLJob._id,
    customJobId: graphQLJob.customJobId || null,
    siteId: graphQLJob.siteId || null,
    customerId: graphQLJob.customerId || null,
    name: graphQLJob.name || null,
    description: graphQLJob.description || null,
    stage: graphQLJob.stage || null,
    dueDate: graphQLJob.dueDate ? new Date(graphQLJob.dueDate).getTime() : null,
    dateIssued: graphQLJob.dateIssued ? new Date(graphQLJob.dateIssued).getTime() : null,
    preferredStartTime: graphQLJob.preferredStartTime || null,
    preferredEndTime: graphQLJob.preferredEndTime || null,
    notes: graphQLJob.notes || null,
    installationTypeId: graphQLJob.installationTypeId || null,
    externalJobId: graphQLJob.externalJobId || null,
    workOrderNo: graphQLJob.workOrderNo || null,
    completedAt: graphQLJob.completedAt ? new Date(graphQLJob.completedAt).getTime() : null,
    inspectorNotes: graphQLJob.inspectorNotes || null,
    customerNotes: graphQLJob.customerNotes || null,
    // JSON fields
    jobData: graphQLJob.jobData || null,
    customerData: graphQLJob.customerData || null,
    siteAddress: graphQLJob.siteAddress || null,
    contractorAssignmentInfo: graphQLJob.contractorAssignmentInfo || null,
    jobScheduleInfo: graphQLJob.jobScheduleInfo || null,
    jobType: graphQLJob.jobType || null,
    installationType: graphQLJob.installationType || null,
    status: graphQLJob.status || null,
    tags: graphQLJob.tags || null,
    total: graphQLJob.total || null,
    contractorJobInfo: graphQLJob.contractorJobInfo || null,
    purchaseOrderInfo: graphQLJob.purchaseOrderInfo || null,
    jobDetail: graphQLJob.jobDetail || null,
    customerPrimaryContact: graphQLJob.customerPrimaryContact || null,
    // Sync metadata - must be timestamps (numbers)
    syncedAt: now.getTime(),
    isDirty: false,
    createdAt: graphQLJob.createdAt ? new Date(graphQLJob.createdAt).getTime() : now.getTime(),
    updatedAt: now.getTime(),
  };
};

const RAW_DATE_FIELDS = {
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  syncedAt: 'synced_at',
  dueDate: 'due_date',
  dateIssued: 'date_issued',
  completedAt: 'completed_at',
};

const setRawTimestamp = (record, column, value) => {
  const timestamp =
    value instanceof Date ? value.getTime() : typeof value === 'number' ? value : Date.now();
  record._setRaw(column, timestamp);
};

const assignJobFields = (record, data, { isNew = false } = {}) => {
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
 * Insert or update jobs from GraphQL response
 * @param {Array} graphQLJobs - Array of job objects from GraphQL
 * @param {Object} options - Options for the operation
 * @returns {Promise<Array>} Array of created/updated job records
 */
export const upsertJobsFromGraphQL = async (graphQLJobs, options = {}) => {
  if (!graphQLJobs || graphQLJobs.length === 0) {
    return [];
  }

  const { batchSize = 50 } = options;

  try {
    const jobs = [];

    // Process in batches for better performance
    for (let i = 0; i < graphQLJobs.length; i += batchSize) {
      const batch = graphQLJobs.slice(i, i + batchSize);

      await database.write(async () => {
        for (const graphQLJob of batch) {
          if (!graphQLJob?._id) {
            console.warn('Skipping job without _id:', graphQLJob);
            continue;
          }

          const jobData = graphQLToJobData(graphQLJob);

          const collection = database.collections.get('jobs');
          const existingJobs = await collection
            .query(Q.where('server_id', graphQLJob._id))
            .fetch();
          const existingJob = safeFirst(existingJobs);

          if (existingJob) {
            const updatedJob = await existingJob.update((job) => {
              assignJobFields(
                job,
                {
                  ...jobData,
                  updatedAt: Date.now(),
                  syncedAt: Date.now(),
                  isDirty: false,
                },
                { isNew: false },
              );
            });
            jobs.push(updatedJob);
          } else {
            const newJob = await collection.create((job) => {
              // Ensure all required date fields are set
              const jobDataWithDefaults = {
                ...jobData,
                createdAt: jobData.createdAt || Date.now(),
                updatedAt: jobData.updatedAt || Date.now(),
                syncedAt: jobData.syncedAt || Date.now(),
              };
              assignJobFields(job, jobDataWithDefaults, { isNew: true });
            });
            jobs.push(newJob);
          }
        }
      });
    }

    return jobs;
  } catch (error) {
    console.error('Error upserting jobs:', error);
    throw error;
  }
};

export const updateJobLocally = async (serverId, updates = {}) => {
  if (!serverId || !updates || Object.keys(updates).length === 0) {
    return;
  }

  try {
    const collection = database.collections.get('jobs');
    const existingJobs = await collection.query(Q.where('server_id', serverId)).fetch();
    const existingJob = safeFirst(existingJobs);
    if (!existingJob) return;

    await database.write(async () => {
      await existingJob.update(job => {
        assignJobFields(
          job,
          {
            ...updates,
            updatedAt: updates.updatedAt || Date.now(),
          },
          { isNew: false },
        );
      });
    });
  } catch (error) {
    console.error('Error updating job locally:', error);
  }
};

/**
 * Get job by server ID
 */
export const getJobByServerId = async (serverId) => {
  try {
    const jobs = await database.collections
      .get('jobs')
      .query(Q.where('server_id', serverId))
      .fetch();
    return safeFirst(jobs) || null;
  } catch (error) {
    console.error('Error getting job:', error);
    return null;
  }
};

/**
 * Get jobs by multiple filters
 */
export const getJobsByFilters = async (filters = {}) => {
  try {
    const {
      customerId,
      stage,
      stageIn,
      stageNin,
      contractorId,
      dueDateFrom,
      dueDateTo,
      limit,
      offset = 0,
      sortBy = 'updated_at',
      sortOrder = 'desc',
    } = filters;

    let query = database.collections.get('jobs').query();

    // Apply filters
    if (customerId) {
      query = query.extend(Q.where('customer_id', customerId));
    }

    if (stage) {
      query = query.extend(Q.where('stage', stage));
    }

    if (stageIn && Array.isArray(stageIn)) {
      query = query.extend(Q.where('stage', Q.oneOf(stageIn)));
    }

    if (stageNin && Array.isArray(stageNin)) {
      const allStages = await database.collections.get('jobs').query().fetch();
      const filteredStages = allStages.filter((job) => !stageNin.includes(job.stage));
      // Note: WatermelonDB doesn't support NOT IN directly, so we filter in memory
      // For better performance with large datasets, consider using a different approach
      query = database.collections.get('jobs').query();
      // We'll filter after fetching
    }

    if (contractorId) {
      // This requires checking the contractor_assignment_info JSON field
      // We'll filter in memory after fetching
    }

    if (dueDateFrom) {
      const fromTimestamp = new Date(dueDateFrom).getTime();
      query = query.extend(Q.where('due_date', Q.gte(fromTimestamp)));
    }

    if (dueDateTo) {
      const toTimestamp = new Date(dueDateTo).getTime();
      query = query.extend(Q.where('due_date', Q.lte(toTimestamp)));
    }

    // Apply pagination
    if (offset > 0) {
      query = query.extend(Q.skip(offset));
    }

    if (limit) {
      query = query.extend(Q.take(limit));
    }

    // Sort
    if (sortBy === 'updated_at') {
      query = query.extend(
        Q.sortBy('updated_at', sortOrder === 'desc' ? Q.desc : Q.asc),
      );
    } else if (sortBy === 'due_date') {
      query = query.extend(
        Q.sortBy('due_date', sortOrder === 'desc' ? Q.desc : Q.asc),
      );
    }

    let jobs = await query.fetch();

    // Apply filters that require in-memory filtering
    if (stageNin && Array.isArray(stageNin)) {
      jobs = jobs.filter((job) => !stageNin.includes(job.stage));
    }

    if (contractorId) {
      jobs = jobs.filter((job) => {
        const assignmentInfo = job.contractorAssignmentInfo;
        if (Array.isArray(assignmentInfo)) {
          return assignmentInfo.some((info) => info.contractorId === contractorId);
        }
        return assignmentInfo?.contractorId === contractorId;
      });
    }

    return jobs;
  } catch (error) {
    console.error('Error getting jobs by filters:', error);
    return [];
  }
};

/**
 * Get jobs by IDs
 */
export const getJobsByIds = async (jobIds) => {
  if (!jobIds || jobIds.length === 0) {
    return [];
  }

  try {
    const jobs = await database.collections
      .get('jobs')
      .query(Q.where('server_id', Q.oneOf(jobIds)))
      .fetch();
    return jobs;
  } catch (error) {
    console.error('Error getting jobs by IDs:', error);
    return [];
  }
};

/**
 * Get all jobs (use with caution for large datasets)
 */
export const getAllJobs = async () => {
  try {
    const jobs = await database.collections.get('jobs').query().fetch();
    return jobs;
  } catch (error) {
    console.error('Error getting all jobs:', error);
    return [];
  }
};

/**
 * Delete job by server ID
 */
export const deleteJob = async (serverId) => {
  try {
    const job = await getJobByServerId(serverId);
    if (job) {
      await database.write(async () => {
        await job.markAsDeleted();
      });
    }
  } catch (error) {
    console.error('Error deleting job:', error);
    throw error;
  }
};

/**
 * Mark job as dirty (has local changes)
 */
export const markJobAsDirty = async (serverId) => {
  try {
    const job = await getJobByServerId(serverId);
    if (job) {
      await database.write(async () => {
        await job.update((j) => {
          j.isDirty = true;
          j.updatedAt = Date.now();
        });
      });
    }
  } catch (error) {
    console.error('Error marking job as dirty:', error);
    throw error;
  }
};

/**
 * Clear all jobs (use with caution)
 */
export const clearAllJobs = async () => {
  try {
    await database.write(async () => {
      const jobs = await database.collections.get('jobs').query().fetch();
      await Promise.all(jobs.map((job) => job.markAsDeleted()));
    });
  } catch (error) {
    console.error('Error clearing jobs:', error);
    throw error;
  }
};
