import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const EDIT_ANNOUNCEMENT = {
  description: 'Update an existing announcement',
  tags: ['ANNOUNCEMENTS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('id', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  body: Schema.object()
    .prop('title', Schema.string())
    .prop('description', Schema.string())
    .prop('scheduledDate', Schema.string().format('date-time'))
    .prop('targetType', Schema.string().enum(['all', 'department', 'employee']))
    .prop('targetIds', Schema.array().items(Schema.string().format('uuid')))
    .valueOf() as JSONSchema,

  response: makeResponseSchema(
    Schema.object()
      .prop('announcementId', Schema.string().format('uuid'))
      .prop('workspaceId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
  ),
};

