import { useDatabase } from '@nozbe/watermelondb/hooks';
import { Q } from '@nozbe/watermelondb';
import { useMemo, useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { upsertSitesFromGraphQL } from '../services/siteService';
import AllGraphqlConstant from '../../graphQl/allGraphQlConstants';
import useIsOffline from '../../hooks/useIsOffline';
import {safeFirst} from '../../utils/helper/safeArrayAccess';

export const useSiteDetails = (siteId) => {
  const database = useDatabase();
  const isOffline = useIsOffline();
  
  // GraphQL query for site details
  const { data, loading, refetch } = useQuery(AllGraphqlConstant.GET_SITE_BY_ID, {
    variables: { id: siteId },
    skip: !siteId || isOffline,
    fetchPolicy: 'network-only',
    onCompleted: async (fetchedData) => {
      const site = fetchedData?.getsites?.sites;
      if (site && !isOffline) {
        try {
          await upsertSitesFromGraphQL([site]);
        } catch (err) {
          console.error('Error saving site details to WatermelonDB:', err);
        }
      }
    },
  });

  // Get site from WatermelonDB (reactive when offline)
  const query = useMemo(() => {
    if (!siteId || !database) return null;
    try {
      return database.collections.get('sites').query(Q.where('server_id', siteId));
    } catch (err) {
      console.error('Error creating query:', err);
      return null;
    }
  }, [database, siteId]);

  const [dbSite, setDbSite] = useState(null);

  useEffect(() => {
    if (!query) {
      setDbSite(null);
      return;
    }

    const subscription = query.observe().subscribe(records => {
      const nextSite = Array.isArray(records) ? safeFirst(records) : records;
      setDbSite(nextSite || null);
    });

    return () => subscription.unsubscribe();
  }, [query]);

  // Convert to GraphQL format
  const siteDetails = useMemo(() => {
    if (isOffline && dbSite) {
      return dbSite.toGraphQLFormat();
    }
    return data?.getsites?.sites || (dbSite ? dbSite.toGraphQLFormat() : null);
  }, [isOffline, dbSite, data]);

  return {
    siteDetails,
    loading: loading && !isOffline,
    refetch,
  };
};

