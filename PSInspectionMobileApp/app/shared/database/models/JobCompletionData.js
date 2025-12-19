import { Model } from '@nozbe/watermelondb';
import { field, json, date, readonly } from '@nozbe/watermelondb/decorators';

export default class JobCompletionData extends Model {
  static table = 'job_completion_data';

  @field('job_id') jobId;
  @field('completion_id') completionId;

  // JSON fields
  @json('completion_media', sanitizeJson) completionMedia;
  @json('checklist_data', sanitizeJson) checklistData;

  // Sync metadata
  @field('is_dirty') isDirty;
  @readonly @date('synced_at') syncedAt;
  @readonly @date('created_at') createdAt;
  @readonly @date('updated_at') updatedAt;
}

// Sanitize function for JSON fields
function sanitizeJson(json) {
  return json || null;
}

