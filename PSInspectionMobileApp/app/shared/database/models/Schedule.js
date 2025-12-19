import { Model } from '@nozbe/watermelondb';
import { field, json, date, readonly, relation } from '@nozbe/watermelondb/decorators';
import { toLocalDateTimeString } from '../../utils/helper/function';

export default class Schedule extends Model {
  static table = 'schedules';

  @field('server_id') serverId;
  @field('job_id') jobId;
  @field('inspector_id') inspectorId;
  @field('status') status;
  @field('job_stage') jobStage;
  @field('external_company_id') externalCompanyId;
  @field('external_cost_center_id') externalCostCenterId;
  @field('external_inspector_id') externalInspectorId;
  @field('external_job_id') externalJobId;
  @field('external_schedule_id') externalScheduleId;
  @field('external_section_id') externalSectionId;

  // JSON fields
  @json('schedules_array', sanitizeJson) schedulesArray;
  @json('job_schedule_info', sanitizeJson) jobScheduleInfo;

  // Sync metadata
  @field('is_dirty') isDirty;
  @readonly @date('synced_at') syncedAt;
  @readonly @date('created_at') createdAt;
  @readonly @date('updated_at') updatedAt;

  // Relations
  @relation('jobs', 'job_id') job;

  // Helper method to convert to GraphQL-like format
  toGraphQLFormat() {
    return {
      _id: this.serverId,
      jobId: this.jobId,
      inspectorId: this.inspectorId,
      status: this.status,
      jobStage: this.jobStage,
      externalCompanyId: this.externalCompanyId,
      externalCostCenterId: this.externalCostCenterId,
      externalInspectorId: this.externalInspectorId,
      externalJobId: this.externalJobId,
      externalScheduleId: this.externalScheduleId,
      externalSectionId: this.externalSectionId,
      schedules: this.schedulesArray || [],
      jobScheduleInfo: this.jobScheduleInfo,
      updatedAt: this.updatedAt ? toLocalDateTimeString(this.updatedAt) : null,
    };
  }
}

// Sanitize function for JSON fields
function sanitizeJson(json) {
  return json || null;
}
