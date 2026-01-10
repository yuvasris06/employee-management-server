import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const CREATE_TASK = {
  description: 'Create a new task for a project',
  tags: ['PROJECT_TASKS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  body: Schema.object()
    .prop('title', Schema.string().required())
    .prop('description', Schema.string())
    .prop(
      'status',
      Schema.anyOf([
        Schema.string().description(
          'Task status name (e.g., "on-going", "completed", "on-hold", "yet-to-start")'
        ),
        Schema.integer().description('Task status ID from master_task_statuses table'),
      ]).description(
        'Task status. Can be status name or statusId. Either status or statusId is required.'
      )
    )
    .prop(
      'statusId',
      Schema.integer().description(
        'Task status ID from master_task_statuses table. Either status or statusId is required.'
      )
    )
    .prop(
      'priority',
      Schema.anyOf([
        Schema.string().description('Task priority name (e.g., "high", "medium", "low")'),
        Schema.integer().description('Task priority ID from master_project_priorities table'),
      ]).description(
        'Task priority. Can be priority name or priorityId. Either priority or priorityId is required.'
      )
    )
    .prop(
      'priorityId',
      Schema.integer().description(
        'Task priority ID from master_project_priorities table. Either priority or priorityId is required.'
      )
    )
    .prop('estimatedHr', Schema.string())
    .prop('actualHr', Schema.string())
    .prop(
      'assignedTo',
      Schema.string().format('uuid').description('Employee ID (UUID) to assign the task to')
    )
    .additionalProperties(true)
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('taskId', Schema.string().format('uuid'))
      .prop('projectId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
      .additionalProperties(true)
  ),
};
