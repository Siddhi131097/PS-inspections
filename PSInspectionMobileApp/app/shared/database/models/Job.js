import { Model } from '@nozbe/watermelondb';
import { field, json, date, readonly, relation } from '@nozbe/watermelondb/decorators';
import { toLocalDateString } from '../../utils/helper/function';

export default class Job extends Model {
  static table = 'jobs';

  @field('server_id') serverId;
  @field('custom_job_id') customJobId;
  @field('site_id') siteId;
  @field('customer_id') customerId;
  @field('name') name;
  @field('description') description;
  @field('stage') stage;
  @field('due_date') dueDate;
  @field('date_issued') dateIssued;
  @field('preferred_start_time') preferredStartTime;
  @field('preferred_end_time') preferredEndTime;
  @field('notes') notes;
  @field('installation_type_id') installationTypeId;
  @field('external_job_id') externalJobId;
  @field('work_order_no') workOrderNo;
  @field('completed_at') completedAt;
  @field('inspector_notes') inspectorNotes;
  @field('customer_notes') customerNotes;

  // JSON fields
  @json('job_data', sanitizeJobData) jobData;
  @json('customer_data', sanitizeJson) customerData;
  @json('site_address', sanitizeJson) siteAddress;
  @json('contractor_assignment_info', sanitizeJson) contractorAssignmentInfo;
  @json('job_schedule_info', sanitizeJson) jobScheduleInfo;
  @json('job_type', sanitizeJson) jobType;
  @json('installation_type', sanitizeJson) installationType;
  @json('status', sanitizeJson) status;
  @json('tags', sanitizeJson) tags;
  @json('total', sanitizeJson) total;
  @json('contractor_job_info', sanitizeJson) contractorJobInfo;
  @json('purchase_order_info', sanitizeJson) purchaseOrderInfo;
  @json('job_detail', sanitizeJson) jobDetail;
  @json('customer_primary_contact', sanitizeJson) customerPrimaryContact;

  // Sync metadata
  @field('is_dirty') isDirty;
  @readonly @date('synced_at') syncedAt;
  @readonly @date('created_at') createdAt;
  @readonly @date('updated_at') updatedAt;

  // Relations
  @relation('schedules', 'job_id') schedules;

  // Helper method to convert to GraphQL-like format
  toGraphQLFormat() {
    return {
      _id: this.serverId,
      customJobId: this.customJobId,
      siteId: this.siteId,
      customerId: this.customerId,
      name: this.name,
      description: this.description,
      stage: this.stage,

      // Convert dates WITHOUT timezone shift
      dueDate: this.dueDate ? toLocalDateString(this.dueDate) : null,
      dateIssued: this.dateIssued ? toLocalDateString(this.dateIssued) : null,
      completedAt: this.completedAt ? toLocalDateString(this.completedAt) : null,

      preferredStartTime: this.preferredStartTime,
      preferredEndTime: this.preferredEndTime,
      notes: this.notes,
      installationTypeId: this.installationTypeId,
      externalJobId: this.externalJobId,
      workOrderNo: this.workOrderNo,
      inspectorNotes: this.inspectorNotes,
      customerNotes: this.customerNotes,
      jobData: this.jobData,
      customerData: this.customerData,
      siteAddress: this.siteAddress,
      contractorAssignmentInfo: this.contractorAssignmentInfo,
      jobScheduleInfo: this.jobScheduleInfo,
      jobType: this.jobType,
      installationType: this.installationType,
      status: this.status,
      tags: this.tags,
      total: this.total,
      contractorJobInfo: this.contractorJobInfo,
      purchaseOrderInfo: this.purchaseOrderInfo,
      jobDetail: this.jobDetail,
      customerPrimaryContact: this.customerPrimaryContact,
    };
  }
}

// Sanitize functions for JSON fields
function sanitizeJson(json) {
  return json || null;
}

function sanitizeJobData(json) {
  if (!json) return null;
  // Ensure medias array exists
  if (json.medias && !Array.isArray(json.medias)) {
    json.medias = [];
  }
  return json;
}
