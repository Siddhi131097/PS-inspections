# WatermelonDB Migration Summary

## ✅ Completed Setup

I've successfully set up WatermelonDB to replace AsyncStorage in your React Native app. Here's what has been implemented:

### 1. **Database Schema & Models** ✅
- Created schema with `jobs` and `schedules` tables
- Created `Job` and `Schedule` models with all necessary fields
- Models include JSON fields for complex nested data (customerData, siteAddress, etc.)

### 2. **Database Initialization** ✅
- Created `app/shared/database/index.js` with database initialization
- Added `DatabaseProvider` component
- Integrated into `App.js` to wrap the entire app

### 3. **Service Functions** ✅
- **jobService.js**: 
  - `upsertJobsFromGraphQL()` - Insert/update jobs from GraphQL responses
  - `getJobsByFilters()` - Query jobs with filters (stage, customer, contractor, date range, etc.)
  - `getJobByServerId()` - Get single job
  - `getJobsByIds()` - Get multiple jobs by IDs
  - Helper functions for marking dirty, deleting, etc.

- **scheduleService.js** (already existed, updated):
  - `upsertSchedulesFromGraphQL()` - Insert/update schedules
  - `getSchedulesByFilters()` - Query schedules with filters
  - Date range queries, inspector/job filtering, etc.

### 4. **Reactive Hooks** ✅
- **useJobs.js**: 
  - `useJobs()` - Observe jobs with filters (automatically updates UI)
  - `useJob()` - Observe single job
  - `useJobsByIds()` - Observe multiple jobs

- **useSchedules.js**:
  - `useSchedules()` - Observe schedules with filters
  - `useSchedule()` - Observe single schedule
  - `useSchedulesByJobId()` - Observe schedules for a job
  - `useSchedulesByInspectorId()` - Observe schedules for an inspector

### 5. **Utility Functions** ✅
- **modelToGraphQL.js**: Convert WatermelonDB models to GraphQL format for backward compatibility
  - `jobToGraphQL()` - Convert single job
  - `scheduleToGraphQL()` - Convert single schedule
  - `jobsToGraphQL()` - Convert array of jobs
  - `schedulesToGraphQL()` - Convert array of schedules

### 6. **Integration Hook** ✅
- Created `useInspectorJobsData.js` as an example integration hook
- Shows how to combine GraphQL queries with WatermelonDB storage
- Automatically saves to WatermelonDB when GraphQL queries complete
- Uses reactive hooks for offline data

## 📋 Next Steps to Complete Migration

### 1. Install Dependencies
```bash
npm install @nozbe/watermelondb@^0.28.0 @nozbe/with-observables@^1.6.0
npm install -D @babel/plugin-proposal-decorators
cd ios && pod install && cd ..
```

**Note**: The Babel decorator plugin is required for WatermelonDB model decorators (`@field`, `@json`, `@date`, etc.) and has been configured in `babel.config.js`.

After installation, restart Metro bundler:
```bash
npm start -- --reset-cache
```

### 2. Update Screens

#### **inspector-home-screen/index.js**
- Replace AsyncStorage calls with WatermelonDB
- Use `useInspectorJobsData` hook or similar pattern
- Update GraphQL `onCompleted` to use `upsertJobsFromGraphQL` and `upsertSchedulesFromGraphQL`

#### **home/hooks/useJobsData.js**
- Replace AsyncStorage.getItem/setItem with WatermelonDB services
- Use `useJobs` and `useSchedules` hooks for reactive data
- Update GraphQL onCompleted to save to WatermelonDB

#### **job-details/hook/useJobDetailsLogic.js**
- Replace `useOfflineCache` with `useJob` hook
- Update GraphQL onCompleted to use `upsertJobsFromGraphQL`

#### **job-completion** and **job-completion-summary**
- Replace AsyncStorage with WatermelonDB
- Use `useJob` hook for reactive job data

### 3. Update useOfflineCache Hook
- Option 1: Replace with WatermelonDB hooks directly
- Option 2: Update to use WatermelonDB as backend instead of AsyncStorage

### 4. Update Network Listener
- Update `startNetworkListener.js` to sync WatermelonDB changes when online
- Can use `isDirty` flag to track unsynced changes

## 🎯 Key Benefits

1. **Performance**: SQLite-based storage is much faster than AsyncStorage
2. **Scalability**: Handles thousands of jobs/schedules efficiently
3. **Reactive UI**: Automatic updates when data changes
4. **Offline Support**: All data available offline with fast queries
5. **Type Safety**: Models provide structure and validation

## 📝 Usage Examples

### Saving Jobs from GraphQL
```javascript
import { upsertJobsFromGraphQL } from '../shared/database/services/jobService';

// In GraphQL query onCompleted
onCompleted: async (data) => {
  const jobs = data?.alljobss?.jobss || [];
  await upsertJobsFromGraphQL(jobs);
}
```

### Observing Jobs Reactively
```javascript
import { useJobs } from '../shared/database/hooks/useJobs';

const jobs = useJobs({
  contractorId: userDetails._id,
  stageNin: ['deleted', 'Archived'],
});
// Component automatically re-renders when jobs change
```

### Querying Jobs
```javascript
import { getJobsByFilters } from '../shared/database/services/jobService';

const jobs = await getJobsByFilters({
  contractorId: userId,
  stageIn: ['Progress'],
  limit: 50,
});
```

## 🔧 Files Created/Modified

### Created:
- `app/shared/database/schema.js` - Database schema
- `app/shared/database/models/Job.js` - Job model
- `app/shared/database/models/Schedule.js` - Schedule model
- `app/shared/database/index.js` - Database initialization
- `app/shared/database/services/jobService.js` - Job service functions
- `app/shared/database/hooks/useJobs.js` - Reactive jobs hooks
- `app/shared/database/hooks/useSchedules.js` - Reactive schedules hooks
- `app/shared/database/DatabaseProvider.js` - Database provider component
- `app/shared/database/utils/modelToGraphQL.js` - Conversion utilities
- `app/features/inspector-home-screen/hooks/useInspectorJobsData.js` - Example integration hook
- `app/shared/database/README.md` - Documentation

### Modified:
- `App.js` - Added DatabaseProvider
- `package.json` - Added WatermelonDB dependencies
- `app/shared/database/services/scheduleService.js` - Updated imports

## ⚠️ Important Notes

1. **Migration Strategy**: The migration can be done gradually. You can keep AsyncStorage for non-critical data and migrate screens one at a time.

2. **Backward Compatibility**: The `modelToGraphQL` utilities ensure existing code that expects GraphQL format will continue to work.

3. **Performance**: WatermelonDB uses SQLite which is much faster than AsyncStorage, especially for large datasets.

4. **Reactive Updates**: The hooks automatically update the UI when data changes, eliminating the need for manual state management in many cases.

5. **Offline Queue**: The existing offline update queue system can be enhanced to work with WatermelonDB's `isDirty` flag.

## 🚀 Ready to Use

The WatermelonDB setup is complete and ready to use. You can start migrating screens one at a time, starting with the most critical ones (inspector-home-screen, home, job-details).

All the infrastructure is in place - you just need to update the screen components to use the new hooks and services instead of AsyncStorage.

