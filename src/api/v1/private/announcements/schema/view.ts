import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const viewAnnouncementResponse: JSONSchema = Schema.object()
  .prop('id', Schema.string().format('uuid'))
  .prop('workspace_id', Schema.string().format('uuid'))
  .prop('title', Schema.string())
  .prop('description', Schema.string())
  .prop('scheduled_date', Schema.anyOf([Schema.string(), Schema.null()]))
  .prop('target_type', Schema.string().enum(['all', 'department', 'employee']))
  .prop('target_ids', Schema.array().items(Schema.string()))
  .prop(
    'target_department_names',
    Schema.array()
      .items(Schema.string())
      .description('Department names (populated when target_type is department)')
  )
  .prop(
    'target_employee_names',
    Schema.array()
      .items(Schema.string())
      .description('Employee names (populated when target_type is employee)')
  )
  .prop('is_active', Schema.boolean())
  .prop('created_at', Schema.string())
  .prop('updated_at', Schema.string())
  .prop(
    'announcement_attachments',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.string().format('uuid'))
        .prop('document_url', Schema.string())
        .prop('file_name', Schema.string())
        .prop('file_size', Schema.number())
        .prop('file_type', Schema.string())
        .prop('meta_data', Schema.object())
    )
  )
  .additionalProperties(true)
  .valueOf() as JSONSchema;

export const VIEW_ANNOUNCEMENT = {
  description: 'Get a single announcement by ID',
  tags: ['ANNOUNCEMENTS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('id', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(viewAnnouncementResponse),
};
