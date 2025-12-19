import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 2,
  tables: [
    tableSchema({
      name: 'jobs',
      columns: [
        { name: 'server_id', type: 'string', isIndexed: true },
        { name: 'custom_job_id', type: 'string', isOptional: true },
        { name: 'site_id', type: 'string', isOptional: true },
        { name: 'customer_id', type: 'string', isOptional: true, isIndexed: true },
        { name: 'name', type: 'string', isOptional: true },
        { name: 'description', type: 'string', isOptional: true },
        { name: 'stage', type: 'string', isOptional: true, isIndexed: true },
        { name: 'due_date', type: 'number', isOptional: true, isIndexed: true },
        { name: 'date_issued', type: 'number', isOptional: true },
        { name: 'preferred_start_time', type: 'string', isOptional: true },
        { name: 'preferred_end_time', type: 'string', isOptional: true },
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'installation_type_id', type: 'string', isOptional: true },
        { name: 'external_job_id', type: 'string', isOptional: true },
        { name: 'work_order_no', type: 'string', isOptional: true },
        { name: 'completed_at', type: 'number', isOptional: true },
        { name: 'inspector_notes', type: 'string', isOptional: true },
        { name: 'customer_notes', type: 'string', isOptional: true },
        // JSON fields for complex nested data
        { name: 'job_data', type: 'string', isOptional: true }, // JSON stringified
        { name: 'customer_data', type: 'string', isOptional: true }, // JSON stringified
        { name: 'site_address', type: 'string', isOptional: true }, // JSON stringified
        { name: 'contractor_assignment_info', type: 'string', isOptional: true }, // JSON stringified
        { name: 'job_schedule_info', type: 'string', isOptional: true }, // JSON stringified
        { name: 'job_type', type: 'string', isOptional: true }, // JSON stringified
        { name: 'installation_type', type: 'string', isOptional: true }, // JSON stringified
        { name: 'status', type: 'string', isOptional: true }, // JSON stringified
        { name: 'tags', type: 'string', isOptional: true }, // JSON stringified
        { name: 'total', type: 'string', isOptional: true }, // JSON stringified
        { name: 'contractor_job_info', type: 'string', isOptional: true }, // JSON stringified
        { name: 'purchase_order_info', type: 'string', isOptional: true }, // JSON stringified
        { name: 'job_detail', type: 'string', isOptional: true }, // JSON stringified
        { name: 'customer_primary_contact', type: 'string', isOptional: true }, // JSON stringified
        // Sync metadata - date fields must NOT be optional when using @date decorator
        { name: 'synced_at', type: 'number', isOptional: false },
        { name: 'is_dirty', type: 'boolean', isOptional: true },
        { name: 'created_at', type: 'number', isOptional: false },
        { name: 'updated_at', type: 'number', isOptional: false },
      ],
    }),
    tableSchema({
      name: 'schedules',
      columns: [
        { name: 'server_id', type: 'string', isIndexed: true },
        { name: 'job_id', type: 'string', isOptional: true, isIndexed: true },
        { name: 'inspector_id', type: 'string', isOptional: true, isIndexed: true },
        { name: 'status', type: 'string', isOptional: true, isIndexed: true },
        { name: 'job_stage', type: 'string', isOptional: true, isIndexed: true },
        { name: 'external_company_id', type: 'string', isOptional: true },
        { name: 'external_cost_center_id', type: 'string', isOptional: true },
        { name: 'external_inspector_id', type: 'string', isOptional: true },
        { name: 'external_job_id', type: 'string', isOptional: true },
        { name: 'external_schedule_id', type: 'string', isOptional: true },
        { name: 'external_section_id', type: 'string', isOptional: true },
        // JSON fields
        { name: 'schedules_array', type: 'string', isOptional: true }, // JSON stringified array of schedule blocks
        { name: 'job_schedule_info', type: 'string', isOptional: true }, // JSON stringified
        // Sync metadata - date fields must NOT be optional when using @date decorator
        { name: 'synced_at', type: 'number', isOptional: false },
        { name: 'is_dirty', type: 'boolean', isOptional: true },
        { name: 'created_at', type: 'number', isOptional: false },
        { name: 'updated_at', type: 'number', isOptional: false },
      ],
    }),
    tableSchema({
      name: 'sites',
      columns: [
        { name: 'server_id', type: 'string', isIndexed: true },
        { name: 'name', type: 'string', isOptional: true },
        { name: 'external_site_id', type: 'string', isOptional: true },
        { name: 'user_id', type: 'string', isOptional: true, isIndexed: true },
        // JSON fields
        { name: 'address', type: 'string', isOptional: true }, // JSON stringified address object
        // Sync metadata - date fields must NOT be optional when using @date decorator
        { name: 'synced_at', type: 'number', isOptional: false },
        { name: 'is_dirty', type: 'boolean', isOptional: true },
        { name: 'created_at', type: 'number', isOptional: false },
        { name: 'updated_at', type: 'number', isOptional: false },
      ],
    }),
    tableSchema({
      name: 'job_completion_data',
      columns: [
        { name: 'job_id', type: 'string', isIndexed: true },
        { name: 'completion_id', type: 'string', isOptional: true },
        // JSON fields
        { name: 'completion_media', type: 'string', isOptional: true }, // JSON stringified media array
        { name: 'checklist_data', type: 'string', isOptional: true }, // JSON stringified checklist object
        // Sync metadata - date fields must NOT be optional when using @date decorator
        { name: 'synced_at', type: 'number', isOptional: false },
        { name: 'is_dirty', type: 'boolean', isOptional: true },
        { name: 'created_at', type: 'number', isOptional: false },
        { name: 'updated_at', type: 'number', isOptional: false },
      ],
    }),
  ],
});
