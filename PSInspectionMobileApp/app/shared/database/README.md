# WatermelonDB Setup for PSInspection Mobile App

This directory contains the WatermelonDB setup for replacing AsyncStorage with a more performant, scalable database solution.

## Overview

WatermelonDB provides:
- **Fast offline data access** - SQLite-based storage with optimized queries
- **Support for large datasets** - Handles thousands of jobs/schedules efficiently
- **Reactive UI updates** - Automatic UI updates when data changes
- **GraphQL sync** - Keeps local cache synced with remote GraphQL APIs

## Installation

1. Install WatermelonDB dependencies:
```bash
npm install @nozbe/watermelondb @nozbe/with-observables
npm install -D @babel/plugin-proposal-decorators
```

2. Configure Babel for decorators (already done in `babel.config.js`):
   - The `@babel/plugin-proposal-decorators` plugin is configured with `legacy: true`
   - This is required for WatermelonDB model decorators (`@field`, `@json`, `@date`, etc.)

3. For iOS, install pods:
```bash
cd ios && pod install && cd ..
```

4. For Android, no additional setup needed (SQLite is included).

5. **Important**: After installing, restart Metro bundler:
```bash
npm start -- --reset-cache
```

## Database Structure

### Tables

1. **jobs** - Stores job data with all nested fields as JSON
2. **schedules** - Stores schedule data linked to jobs

### Models

- `Job` - Job model with all fields and helper methods
- `Schedule` - Schedule model with all fields and helper methods

## Usage

### Basic Setup

The database is already initialized in `App.js` with `DatabaseProvider`. All components can use the hooks directly.

### Insert/Update Jobs from GraphQL

```javascript
import { upsertJobsFromGraphQL } from '../shared/database/services/jobService';

// In GraphQL onCompleted callback
onCompleted: async (data) => {
  const jobs = data?.alljobss?.jobss || [];
  await upsertJobsFromGraphQL(jobs);
}
```

### Query Jobs

```javascript
import { useJobs } from '../shared/database/hooks/useJobs';

// In component
const jobs = useJobs({
  contractorId: userDetails._id,
  stageNin: ['deleted', 'Archived'],
  sortBy: 'updated_at',
  sortOrder: 'desc',
});
```

### Observe Jobs Reactively

The `useJobs` and `useSchedules` hooks automatically update the UI when data changes in the database.

```javascript
// Jobs automatically update when database changes
const jobs = useJobs({ contractorId: userId });
// Component re-renders when jobs change
```

### Query by Date or Filter

```javascript
import { getJobsByFilters } from '../shared/database/services/jobService';

const jobs = await getJobsByFilters({
  contractorId: userId,
  stageIn: ['Progress'],
  dueDateFrom: '2024-01-01',
  dueDateTo: '2024-12-31',
  limit: 50,
  offset: 0,
});
```

### Convert to GraphQL Format

For backward compatibility with existing code:

```javascript
import { jobsToGraphQL, schedulesToGraphQL } from '../shared/database/utils/modelToGraphQL';

const graphQLJobs = jobsToGraphQL(dbJobs);
const graphQLSchedules = schedulesToGraphQL(dbSchedules);
```

## Migration from AsyncStorage

The migration is done gradually:

1. **GraphQL onCompleted handlers** - Save to WatermelonDB instead of AsyncStorage
2. **Offline data loading** - Use reactive hooks instead of AsyncStorage.getItem
3. **Data updates** - Use WatermelonDB services instead of AsyncStorage.setItem

## Services

- `jobService.js` - All job-related database operations
- `scheduleService.js` - All schedule-related database operations

## Hooks

- `useJobs.js` - Reactive hooks for observing jobs
- `useSchedules.js` - Reactive hooks for observing schedules

## Key Features

1. **Automatic Sync** - Data saved to WatermelonDB when GraphQL queries complete
2. **Reactive Updates** - UI automatically updates when database changes
3. **Offline Support** - All data available offline with fast queries
4. **Large Dataset Support** - Efficient queries even with thousands of records

## Performance Tips

1. Use indexed fields for queries (server_id, customer_id, etc.)
2. Use pagination (limit/offset) for large result sets
3. Filter in-memory only when necessary (e.g., JSON fields)
4. Batch operations when inserting/updating multiple records

## Troubleshooting

1. **Database not initialized** - Ensure `DatabaseProvider` wraps your app in `App.js`
2. **Hooks not updating** - Ensure you're using `useDatabase()` from `@nozbe/watermelondb/hooks`
3. **Query errors** - Check that field names match schema exactly (snake_case)
