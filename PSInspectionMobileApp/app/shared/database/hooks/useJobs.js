import { useDatabase } from '@nozbe/watermelondb/hooks';
import { Q } from '@nozbe/watermelondb';
import { useMemo, useEffect, useState } from 'react';
import { safeFirst } from '../../utils/helper/safeArrayAccess';

/**
 * Hook to observe jobs with filters
 * Returns reactive jobs that update automatically when database changes
 */
export const useJobs = (filters = {}) => {
  const database = useDatabase();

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
    enabled = true,
  } = filters;

  // Build query
  const query = useMemo(() => {
    if (!database || !enabled) return null;
    try {
      let q = database.collections.get('jobs').query();

      if (customerId) {
        q = q.extend(Q.where('customer_id', customerId));
      }

      if (stage) {
        q = q.extend(Q.where('stage', stage));
      }

      if (stageIn && Array.isArray(stageIn)) {
        q = q.extend(Q.where('stage', Q.oneOf(stageIn)));
      }

      if (dueDateFrom) {
        const fromTimestamp = new Date(dueDateFrom).getTime();
        q = q.extend(Q.where('due_date', Q.gte(fromTimestamp)));
      }

      if (dueDateTo) {
        const toTimestamp = new Date(dueDateTo).getTime();
        q = q.extend(Q.where('due_date', Q.lte(toTimestamp)));
      }

      if (offset > 0) {
        q = q.extend(Q.skip(offset));
      }

      if (limit) {
        q = q.extend(Q.take(limit));
      }

      // Sort
      if (sortBy === 'updated_at') {
        q = q.extend(Q.sortBy('updated_at', sortOrder === 'desc' ? Q.desc : Q.asc));
      } else if (sortBy === 'due_date') {
        q = q.extend(Q.sortBy('due_date', sortOrder === 'desc' ? Q.desc : Q.asc));
      }

      return q;
    } catch (err) {
      console.error('Error creating jobs query:', err);
      return null;
    }
  }, [
    database,
    customerId,
    stage,
    stageIn,
    dueDateFrom,
    dueDateTo,
    limit,
    offset,
    sortBy,
    sortOrder,
    enabled,
  ]);

  // Observe query reactively
  const [observedJobs, setObservedJobs] = useState([]);

  useEffect(() => {
    if (!query) {
      setObservedJobs([]);
      return;
    }

    const subscription = query.observe().subscribe(jobs => {
      setObservedJobs(Array.isArray(jobs) ? jobs : []);
    });

    return () => subscription.unsubscribe();
  }, [query]);

  // Apply filters that require in-memory filtering
  return useMemo(() => {
    let filtered = observedJobs || [];

    if (stageNin && Array.isArray(stageNin)) {
      filtered = filtered?.filter((job) => !stageNin.includes(job.stage));
    }

    if (contractorId) {
      filtered = filtered?.filter((job) => {
        const assignmentInfo = job.contractorAssignmentInfo;
        if (Array.isArray(assignmentInfo)) {
          return assignmentInfo.some((info) => info.contractorId === contractorId);
        }
        return assignmentInfo?.contractorId === contractorId;
      });
    }

    return filtered;
  }, [observedJobs, stageNin, contractorId]);
};

/**
 * Hook to observe a single job by server ID
 */
export const useJob = (serverId, options = {}) => {
  const database = useDatabase();
  const { enabled = true } = options;
  const [job, setJob] = useState(null);

  const query = useMemo(() => {
    if (!database || !serverId || !enabled) {
      return null;
    }

    try {
      return database.collections.get('jobs').query(Q.where('server_id', serverId));
    } catch (err) {
      console.error('Error creating job query:', err);
      return null;
    }
  }, [database, serverId, enabled]);

  useEffect(() => {
    if (!query) {
      setJob(null);
      return;
    }

    const subscription = query.observe().subscribe(records => {
      const nextJob = Array.isArray(records) ? safeFirst(records) : records;
      setJob(nextJob || null);
    });

    return () => subscription.unsubscribe();
  }, [query]);

  return job;
};

/**
 * Hook to observe jobs by IDs
 */
export const useJobsByIds = (jobIds = [], options = {}) => {
  const database = useDatabase();
  const { enabled = true } = options;
  const [jobs, setJobs] = useState([]);

  const query = useMemo(() => {
    if (!database || !jobIds?.length || !enabled) {
      return null;
    }

    try {
      return database.collections.get('jobs').query(Q.where('server_id', Q.oneOf(jobIds)));
    } catch (err) {
      console.error('Error creating jobs by IDs query:', err);
      return null;
    }
  }, [database, jobIds, enabled]);

  useEffect(() => {
    if (!query) {
      setJobs([]);
      return;
    }

    const subscription = query.observe().subscribe(records => {
      setJobs(Array.isArray(records) ? records : []);
    });

    return () => subscription.unsubscribe();
  }, [query]);

  return jobs;
};
