import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getAnnouncementsResponses: JSONSchema = Schema.object()
  .prop(
    'page',
    Schema.array().items(
      Schema.object()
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
    )
  )
  .prop('count', Schema.integer())
  .prop('limit', Schema.integer())
  .prop('offset', Schema.integer())
  .prop('totalPages', Schema.integer())
  .prop('totalCount', Schema.integer())
  .prop('previousPage', Schema.anyOf([Schema.integer(), Schema.null()]))
  .prop('currentPage', Schema.integer())
  .prop('nextPage', Schema.anyOf([Schema.integer(), Schema.null()]))
  .prop('previousPageLink', Schema.anyOf([Schema.string(), Schema.null()]))
  .prop('currentPageLink', Schema.string())
  .prop('nextPageLink', Schema.anyOf([Schema.string(), Schema.null()]))
  .prop('firstPageLink', Schema.string())
  .prop('lastPageLink', Schema.string())
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

export const GET_ANNOUNCEMENTS = {
  description:
    'The purpose of this schema is to define the structure and constraints for an API endpoint that gets all announcements.',
  tags: ['ANNOUNCEMENTS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  query: Schema.object()
    .prop('offset', Schema.number().minimum(0).required())
    .prop('limit', Schema.number().minimum(1).required())
    .prop('search', Schema.string().maxLength(255))
    .prop('sort', Schema.string())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(getAnnouncementsResponses),
};
