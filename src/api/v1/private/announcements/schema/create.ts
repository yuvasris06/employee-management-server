import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const CREATE_ANNOUNCEMENT = {
  description: 'Create a new announcement with target configuration',
  tags: ['ANNOUNCEMENTS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  body: Schema.object()
    .prop('title', Schema.string().required())
    .prop('description', Schema.string())
    .prop('scheduledDate', Schema.string().format('date-time'))
    .prop('targetType', Schema.string().enum(['all', 'department', 'employee']).required())
    .prop('targetIds', Schema.array().items(Schema.string().format('uuid')))
    .prop(
      'attachments',
      Schema.array().items(
        Schema.object()
          .prop('documentUrl', Schema.string().format('uri').required())
          .prop('fileName', Schema.string())
          .prop('fileSize', Schema.number())
          .prop('fileType', Schema.string())
          .prop('metaData', Schema.object())
      )
    )
    .valueOf() as JSONSchema,

  response: makeResponseSchema(
    Schema.object()
      .prop('announcementId', Schema.string().format('uuid'))
      .prop('workspaceId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
  ),
};

