import { useDatabase } from '@nozbe/watermelondb/hooks';
import { Q } from '@nozbe/watermelondb';
import { useMemo, useState, useEffect } from 'react';
import { toDateKey } from '../../utils/helper/function';
import {safeFirst} from '../../utils/helper/safeArrayAccess';

/**
 * Hook to observe schedules with filters
 * Returns reactive schedules that update automatically when database changes
 */
export const useSchedules = (filters = {}) => {
  const database = useDatabase();

  const {
    jobId,
    inspectorId,
    status,
    statusIn,
    jobStage,
    jobStageIn,
    limit,
    offset = 0,
    startDate,
    endDate,
    enabled = true,
  } = filters;

  // Build query
  const query = useMemo(() => {
    if (!database || !enabled) return null;
    try {
      let q = database.collections.get('schedules').query();

      if (jobId) {
        q = q.extend(Q.where('job_id', jobId));
      }

      if (inspectorId) {
        q = q.extend(Q.where('inspector_id', inspectorId));
      }

      if (status) {
        q = q.extend(Q.where('status', status));
      }

      if (statusIn && Array.isArray(statusIn)) {
        q = q.extend(Q.where('status', Q.oneOf(statusIn)));
      }

      if (jobStage) {
        q = q.extend(Q.where('job_stage', jobStage));
      }

      if (jobStageIn && Array.isArray(jobStageIn)) {
        q = q.extend(Q.where('job_stage', Q.oneOf(jobStageIn)));
      }

      if (offset > 0) {
        q = q.extend(Q.skip(offset));
      }

      if (limit) {
        q = q.extend(Q.take(limit));
      }

      // Sort by updated_at desc
      q = q.extend(Q.sortBy('updated_at', Q.desc));

      return q;
    } catch (err) {
      console.error('Error creating schedules query:', err);
      return null;
    }
  }, [database, jobId, inspectorId, status, statusIn, jobStage, jobStageIn, limit, offset, enabled]);

  // Observe query reactively
  const [observedSchedules, setObservedSchedules] = useState([]);

  useEffect(() => {
    if (!query) {
      setObservedSchedules([]);
      return;
    }

    const subscription = query.observe().subscribe(schedules => {
      setObservedSchedules(Array.isArray(schedules) ? schedules : []);
    });

    return () => subscription.unsubscribe();
  }, [query]);

  // Filter by date range if provided (requires in-memory filtering)
  return useMemo(() => {
    if (!startDate || !endDate) {
      return observedSchedules;
    }

    const rangeStartKey = toDateKey(startDate);
    const rangeEndKey = toDateKey(endDate);

    if (!rangeStartKey || !rangeEndKey) {
      return observedSchedules;
    }

    const rangeStartTime = new Date(`${rangeStartKey}T00:00:00Z`).getTime();
    const rangeEndTime = new Date(`${rangeEndKey}T23:59:59Z`).getTime();

    return observedSchedules.filter((schedule) => {
      const schedulesArray = schedule.schedulesArray || [];
      return schedulesArray.some((block) => {
        const blockStartKey = toDateKey(block.startDateTime || block.startDate);
        const blockEndKey = toDateKey(block.endDateTime || block.endDate || block.startDateTime || block.startDate);

        if (!blockStartKey) return false;

        const blockStartTime = new Date(`${blockStartKey}T00:00:00Z`).getTime();
        const blockEndTime = blockEndKey
          ? new Date(`${blockEndKey}T23:59:59Z`).getTime()
          : blockStartTime;

        return (
          (blockStartTime >= rangeStartTime && blockStartTime <= rangeEndTime) ||
          (blockEndTime >= rangeStartTime && blockEndTime <= rangeEndTime) ||
          (blockStartTime <= rangeStartTime && blockEndTime >= rangeEndTime)
        );
      });
    });
  }, [observedSchedules, startDate, endDate]);
};

/**
 * Hook to observe a single schedule by server ID
 */
export const useSchedule = (serverId, options = {}) => {
  const database = useDatabase();
  const { enabled = true } = options;
  const [schedule, setSchedule] = useState(null);

  const query = useMemo(() => {
    if (!database || !serverId || !enabled) {
      return null;
    }

    try {
      return database.collections.get('schedules').query(Q.where('server_id', serverId));
    } catch (err) {
      console.error('Error creating schedule query:', err);
      return null;
    }
  }, [database, serverId, enabled]);

  useEffect(() => {
    if (!query) {
      setSchedule(null);
      return;
    }

    const subscription = query.observe().subscribe(records => {
      const nextSchedule = Array.isArray(records) ? safeFirst(records) : records;
      setSchedule(nextSchedule || null);
    });

    return () => subscription.unsubscribe();
  }, [query]);

  return schedule;
};

/**
 * Hook to observe schedules by job ID
 */
export const useSchedulesByJobId = (jobId, options = {}) => {
  const database = useDatabase();
  const { enabled = true } = options;
  const [schedules, setSchedules] = useState([]);

  const query = useMemo(() => {
    if (!database || !jobId || !enabled) {
      return null;
    }

    try {
      return database.collections.get('schedules').query(Q.where('job_id', jobId));
    } catch (err) {
      console.error('Error creating schedules by job ID query:', err);
      return null;
    }
  }, [database, jobId, enabled]);

  useEffect(() => {
    if (!query) {
      setSchedules([]);
      return;
    }

    const subscription = query.observe().subscribe(records => {
      setSchedules(Array.isArray(records) ? records : []);
    });

    return () => subscription.unsubscribe();
  }, [query]);

  return schedules;
};

/**
 * Hook to observe schedules by inspector ID
 */
export const useSchedulesByInspectorId = (inspectorId, options = {}) => {
  const database = useDatabase();
  const { enabled = true } = options;
  const [schedules, setSchedules] = useState([]);

  const query = useMemo(() => {
    if (!database || !inspectorId || !enabled) {
      return null;
    }

    try {
      return database.collections.get('schedules').query(Q.where('inspector_id', inspectorId));
    } catch (err) {
      console.error('Error creating schedules by inspector ID query:', err);
      return null;
    }
  }, [database, inspectorId, enabled]);

  useEffect(() => {
    if (!query) {
      setSchedules([]);
      return;
    }

    const subscription = query.observe().subscribe(records => {
      setSchedules(Array.isArray(records) ? records : []);
    });

    return () => subscription.unsubscribe();

  }, [query]);

  return schedules;
};
