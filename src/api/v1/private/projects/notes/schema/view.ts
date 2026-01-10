import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const GET_NOTE = {
  description: 'Get a note by ID',
  tags: ['PROJECT_NOTES'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .prop('noteId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('id', Schema.string().format('uuid'))
      .prop('project_id', Schema.string().format('uuid'))
      .prop('title', Schema.string())
      .prop('description', Schema.anyOf([Schema.string(), Schema.null()]))
      .prop('created_at', Schema.anyOf([Schema.string(), Schema.null()]))
      .prop('created_by', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
      .additionalProperties(true)
  ),
};
