import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const DELETE_TASK = {
  description: 'Delete a task',
  tags: ['PROJECT_TASKS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .prop('taskId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object().prop('taskId', Schema.string().format('uuid')).prop('message', Schema.string())
  ),
};
