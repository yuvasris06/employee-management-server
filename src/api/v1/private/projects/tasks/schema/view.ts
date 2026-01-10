import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const GET_TASK = {
  description: 'Get a task by ID',
  tags: ['PROJECT_TASKS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .prop('taskId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('id', Schema.string().format('uuid'))
      .prop('title', Schema.string())
      .prop('description', Schema.anyOf([Schema.string(), Schema.null()]))
      .prop('status', Schema.anyOf([Schema.string(), Schema.null()]))
      .prop('status_id', Schema.integer())
      .prop('priority', Schema.anyOf([Schema.string(), Schema.null()]))
      .prop('priority_id', Schema.integer())
      .prop('estimated_hr', Schema.anyOf([Schema.string(), Schema.null()]))
      .prop('actual_hr', Schema.anyOf([Schema.string(), Schema.null()]))
      .prop('assigned_to', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
      .prop('assigned_to_name', Schema.anyOf([Schema.string(), Schema.null()]))
      .prop(
        'assigned_to_profile_pic',
        Schema.anyOf([Schema.string(), Schema.null()]).description('Assignee profile picture URL')
      )
      .prop('created_at', Schema.anyOf([Schema.string(), Schema.null()]))
      .additionalProperties(true)
  ),
};
