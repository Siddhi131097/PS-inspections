import { database } from '../index';
import { Q } from '@nozbe/watermelondb';
import {safeFirst} from '../../utils/helper/safeArrayAccess';

/**
 * Convert GraphQL site data to WatermelonDB format
 */
const graphQLToSiteData = (graphQLSite) => {
  const now = new Date();
  return {
    serverId: graphQLSite._id,
    name: graphQLSite.name || null,
    externalSiteId: graphQLSite.externalSiteId || null,
    userId: graphQLSite.userId || null,
    address: graphQLSite.address || null,
    // Sync metadata - must be timestamps (numbers)
    syncedAt: now.getTime(),
    isDirty: false,
    createdAt: graphQLSite.createdAt ? new Date(graphQLSite.createdAt).getTime() : now.getTime(),
    updatedAt: now.getTime(),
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

const assignSiteFields = (record, data, { isNew = false } = {}) => {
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
 * Insert or update sites from GraphQL response
 * @param {Array} graphQLSites - Array of site objects from GraphQL
 * @param {Object} options - Options for the operation
 * @returns {Promise<Array>} Array of created/updated site records
 */
export const upsertSitesFromGraphQL = async (graphQLSites, options = {}) => {
  if (!graphQLSites || graphQLSites.length === 0) {
    return [];
  }

  const { batchSize = 50 } = options;

  try {
    const sites = [];

    // Process in batches for better performance
    for (let i = 0; i < graphQLSites.length; i += batchSize) {
      const batch = graphQLSites.slice(i, i + batchSize);

      await database.write(async () => {
        for (const graphQLSite of batch) {
          if (!graphQLSite?._id) {
            console.warn('Skipping site without _id:', graphQLSite);
            continue;
          }

          const siteData = graphQLToSiteData(graphQLSite);

          const collection = database.collections.get('sites');
          const existingSites = await collection
            .query(Q.where('server_id', graphQLSite._id))
            .fetch();
          const existingSite = safeFirst(existingSites);

          if (existingSite) {
            const updatedSite = await existingSite.update((site) => {
              assignSiteFields(
                site,
                {
                  ...siteData,
                  updatedAt: Date.now(),
                  syncedAt: Date.now(),
                  isDirty: false,
                },
                { isNew: false },
              );
            });
            sites.push(updatedSite);
          } else {
            const newSite = await collection.create((site) => {
              // Ensure all required date fields are set
              const siteDataWithDefaults = {
                ...siteData,
                createdAt: siteData.createdAt || Date.now(),
                updatedAt: siteData.updatedAt || Date.now(),
                syncedAt: siteData.syncedAt || Date.now(),
              };
              assignSiteFields(site, siteDataWithDefaults, { isNew: true });
            });
            sites.push(newSite);
          }
        }
      });
    }

    return sites;
  } catch (error) {
    console.error('Error upserting sites:', error);
    throw error;
  }
};

/**
 * Get site by server ID
 */
export const getSiteByServerId = async (serverId) => {
  try {
    const sites = await database.collections
      .get('sites')
      .query(Q.where('server_id', serverId))
      .fetch();
    return safeFirst(sites) || null;
  } catch (error) {
    console.error('Error getting site:', error);
    return null;
  }
};

/**
 * Get sites by user ID
 */
export const getSitesByUserId = async (userId) => {
  try {
    const sites = await database.collections
      .get('sites')
      .query(Q.where('user_id', userId))
      .fetch();
    return sites;
  } catch (error) {
    console.error('Error getting sites by user ID:', error);
    return [];
  }
};

/**
 * Get all sites (use with caution for large datasets)
 */
export const getAllSites = async () => {
  try {
    const sites = await database.collections.get('sites').query().fetch();
    return sites;
  } catch (error) {
    console.error('Error getting all sites:', error);
    return [];
  }
};

/**
 * Update site locally
 */
export const updateSiteLocally = async (serverId, updates = {}) => {
  if (!serverId || !updates || Object.keys(updates).length === 0) {
    return;
  }

  try {
    const collection = database.collections.get('sites');
    const existingSites = await collection.query(Q.where('server_id', serverId)).fetch();
    const existingSite = safeFirst(existingSites);
    if (!existingSite) return;

    await database.write(async () => {
      await existingSite.update((site) => {
        assignSiteFields(
          site,
          {
            ...updates,
            updatedAt: updates.updatedAt || Date.now(),
          },
          { isNew: false },
        );
      });
    });
  } catch (error) {
    console.error('Error updating site locally:', error);
  }
};

/**
 * Delete site by server ID
 */
export const deleteSite = async (serverId) => {
  try {
    const site = await getSiteByServerId(serverId);
    if (site) {
      await database.write(async () => {
        await site.markAsDeleted();
      });
    }
  } catch (error) {
    console.error('Error deleting site:', error);
    throw error;
  }
};

