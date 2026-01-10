import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const DELETE_NOTE = {
  description: 'Delete a note',
  tags: ['PROJECT_NOTES'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .prop('noteId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('noteId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
      .additionalProperties(true)
  ),
};
