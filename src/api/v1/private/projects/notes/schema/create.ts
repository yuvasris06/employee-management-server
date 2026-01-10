import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const CREATE_NOTE = {
  description: 'Create a new note for a project',
  tags: ['PROJECT_NOTES'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  body: Schema.object()
    .prop('title', Schema.string().required())
    .prop('description', Schema.string())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('noteId', Schema.string().format('uuid'))
      .prop('projectId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
      .additionalProperties(true)
  ),
};
