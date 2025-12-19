import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { schema } from './schema';
import { schemaMigrations, addColumns, createTable } from '@nozbe/watermelondb/Schema/migrations';
import Job from './models/Job';
import Schedule from './models/Schedule';
import Site from './models/Site';
import JobCompletionData from './models/JobCompletionData';

// Import platform-specific path
import { Platform } from 'react-native';
import { setGenerator } from '@nozbe/watermelondb/utils/common/randomId';

// Use a simple ID generator for better performance
setGenerator(() => {
  return `watermelon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
});

// Create migrations - required even for initial schema
const migrations = schemaMigrations({
  migrations: [
    {
      toVersion: 2,
      steps: [
        createTable({
          name: 'sites',
          columns: [
            { name: 'server_id', type: 'string', isIndexed: true },
            { name: 'name', type: 'string', isOptional: true },
            { name: 'external_site_id', type: 'string', isOptional: true },
            { name: 'user_id', type: 'string', isOptional: true, isIndexed: true },
            { name: 'address', type: 'string', isOptional: true },
            { name: 'synced_at', type: 'number', isOptional: false },
            { name: 'is_dirty', type: 'boolean', isOptional: true },
            { name: 'created_at', type: 'number', isOptional: false },
            { name: 'updated_at', type: 'number', isOptional: false },
          ],
        }),
        createTable({
          name: 'job_completion_data',
          columns: [
            { name: 'job_id', type: 'string', isIndexed: true },
            { name: 'completion_id', type: 'string', isOptional: true },
            { name: 'completion_media', type: 'string', isOptional: true },
            { name: 'checklist_data', type: 'string', isOptional: true },
            { name: 'synced_at', type: 'number', isOptional: false },
            { name: 'is_dirty', type: 'boolean', isOptional: true },
            { name: 'created_at', type: 'number', isOptional: false },
            { name: 'updated_at', type: 'number', isOptional: false },
          ],
        }),
      ],
    },
  ],
});

// Create SQLite adapter
const adapter = new SQLiteAdapter({
  schema,
  migrations,
  // Optional: JSI (JavaScript Interface) for better performance
  // Disable JSI for now - enable after testing
  jsi: false,
  // Optional: onSetUpError callback
  onSetUpError: error => {
    console.error('WatermelonDB setup error:', error);
  },
});

// Create database instance
let databaseInstance = null;

try {
  databaseInstance = new Database({
    adapter,
    modelClasses: [Job, Schedule, Site, JobCompletionData],
  });
  console.log('WatermelonDB initialized successfully');
} catch (error) {
  console.error('Failed to initialize WatermelonDB:', error);
  throw error;
}

export const database = databaseInstance;

// Export for use in services
export { Job, Schedule, Site, JobCompletionData };
