import { toLocalDateTimeString } from "../../utils/helper/function";

/**
 * Convert WatermelonDB Job model to GraphQL format
 */
export const jobToGraphQL = (job) => {
  if (!job) return null;
  
  // Use the model's toGraphQLFormat method if available, otherwise convert manually
  if (typeof job.toGraphQLFormat === 'function') {
    return job.toGraphQLFormat();
  }

  return {
    _id: job.serverId,
    customJobId: job.customJobId,
    siteId: job.siteId,
    customerId: job.customerId,
    name: job.name,
    description: job.description,
    stage: job.stage,

    dueDate: job.dueDate ? toLocalDateTimeString(job.dueDate) : null,
    dateIssued: job.dateIssued ? toLocalDateTimeString(job.dateIssued) : null,
    completedAt: job.completedAt ? toLocalDateTimeString(job.completedAt) : null,

    preferredStartTime: job.preferredStartTime,
    preferredEndTime: job.preferredEndTime,
    notes: job.notes,
    installationTypeId: job.installationTypeId,
    externalJobId: job.externalJobId,
    workOrderNo: job.workOrderNo,
    inspectorNotes: job.inspectorNotes,
    customerNotes: job.customerNotes,
    jobData: job.jobData,
    customerData: job.customerData,
    siteAddress: job.siteAddress,
    contractorAssignmentInfo: job.contractorAssignmentInfo,
    jobScheduleInfo: job.jobScheduleInfo,
    jobType: job.jobType,
    installationType: job.installationType,
    status: job.status,
    tags: job.tags,
    total: job.total,
    contractorJobInfo: job.contractorJobInfo,
    purchaseOrderInfo: job.purchaseOrderInfo,
    jobDetail: job.jobDetail,
    customerPrimaryContact: job.customerPrimaryContact,
  };
};

/**
 * Convert WatermelonDB Schedule model to GraphQL format
 */
export const scheduleToGraphQL = (schedule) => {
  if (!schedule) return null;
  
  // Use the model's toGraphQLFormat method if available, otherwise convert manually
  if (typeof schedule.toGraphQLFormat === 'function') {
    return schedule.toGraphQLFormat();
  }

  return {
    _id: schedule.serverId,
    jobId: schedule.jobId,
    inspectorId: schedule.inspectorId,
    status: schedule.status,
    jobStage: schedule.jobStage,
    externalCompanyId: schedule.externalCompanyId,
    externalCostCenterId: schedule.externalCostCenterId,
    externalInspectorId: schedule.externalInspectorId,
    externalJobId: schedule.externalJobId,
    externalScheduleId: schedule.externalScheduleId,
    externalSectionId: schedule.externalSectionId,
    schedules: schedule.schedulesArray || [],
    jobScheduleInfo: schedule.jobScheduleInfo,

    updatedAt: schedule.updatedAt ? toLocalDateTimeString(schedule.updatedAt) : null,
  };
};

/**
 * Convert array of jobs to GraphQL format
 */
export const jobsToGraphQL = (jobs) => {
  if (!jobs || !Array.isArray(jobs)) return [];
  return jobs.map(jobToGraphQL).filter(Boolean);
};

/**
 * Convert array of schedules to GraphQL format
 */
export const schedulesToGraphQL = (schedules) => {
  if (!schedules || !Array.isArray(schedules)) return [];
  return schedules.map(scheduleToGraphQL).filter(Boolean);
};

