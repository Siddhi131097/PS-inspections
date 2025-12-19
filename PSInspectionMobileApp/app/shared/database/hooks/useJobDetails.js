import { useDatabase } from '@nozbe/watermelondb/hooks';
import { Q } from '@nozbe/watermelondb';
import { useMemo, useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { upsertJobsFromGraphQL } from '../services/jobService';
import { jobToGraphQL } from '../utils/modelToGraphQL';
import AllGraphqlConstant from '../../graphQl/allGraphQlConstants';
import useIsOffline from '../../hooks/useIsOffline';
import { safeFirst } from '../../utils/helper/safeArrayAccess';

/**
 * Hook to observe a single job by ID with GraphQL sync
 * Automatically saves to WatermelonDB when data is fetched
 */
export const useJobDetails = (jobId) => {
  const database = useDatabase();
  const isOffline = useIsOffline();
  
  // GraphQL query for job details
  const { data, loading, refetch } = useQuery(AllGraphqlConstant.GET_JOB_BY_ID, {
    variables: { id: jobId },
    skip: !jobId || isOffline,
    fetchPolicy: 'network-only',
    onCompleted: async (fetchedData) => {
      const job = fetchedData?.getjobs?.jobs;
      if (job && !isOffline) {
        try {
          await upsertJobsFromGraphQL([job]);
        } catch (err) {
          console.error('Error saving job details to WatermelonDB:', err);
        }
      }
    },
  });

  // Get job from WatermelonDB (reactive when offline)
  const query = useMemo(() => {
    if (!jobId || !database) return null;
    try {
      return database.collections.get('jobs').query(Q.where('server_id', jobId));
    } catch (err) {
      console.error('Error creating query:', err);
      return null;
    }
  }, [database, jobId]);

  const [dbJob, setDbJob] = useState(null);

  useEffect(() => {
    if (!query) {
      setDbJob(null);
      return;
    }

    const subscription = query.observe().subscribe(records => {
      const nextJob = Array.isArray(records) ? safeFirst(records) : records;
      setDbJob(nextJob || null);
    });

    return () => subscription.unsubscribe();
  }, [query]);

  // Convert to GraphQL format
  const jobDetails = useMemo(() => {
    if (isOffline) {
      return dbJob ? jobToGraphQL(dbJob) : null;
    }
    return data?.getjobs?.jobs || (dbJob ? jobToGraphQL(dbJob) : null);
  }, [isOffline, dbJob, data]);

  return {
    jobDetails,
    loading,
    refetch,
  };
};

