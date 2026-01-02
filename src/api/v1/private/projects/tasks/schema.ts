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
    .prop('status', Schema.string().enum(['on-going', 'completed', 'on-hold', 'yet-to-start']).required())
    .prop('priority', Schema.string().enum(['high', 'medium', 'low']).required())
    .prop('estimatedHr', Schema.string())
    .prop('actualHr', Schema.string())
    .prop('assigneeIds', Schema.array().items(Schema.string().format('uuid')))
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('taskId', Schema.string().format('uuid'))
      .prop('projectId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
  ),
};

export const GET_TASKS = {
  description: 'Get all tasks for a project',
  tags: ['PROJECT_TASKS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.string().format('uuid'))
        .prop('project_id', Schema.string().format('uuid'))
        .prop('title', Schema.string())
        .prop('description', Schema.string())
        .prop('status', Schema.string())
        .prop('priority', Schema.string())
        .prop('estimated_hr', Schema.string())
        .prop('actual_hr', Schema.string())
        .prop('assignee_ids', Schema.array().items(Schema.string().format('uuid')))
        .prop('assignee_names', Schema.array().items(Schema.string()))
        .prop('created_at', Schema.string())
        .prop('created_by', Schema.string().format('uuid'))
    )
  ),
};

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
      .prop('project_id', Schema.string().format('uuid'))
      .prop('title', Schema.string())
      .prop('description', Schema.string())
      .prop('status', Schema.string())
      .prop('priority', Schema.string())
      .prop('estimated_hr', Schema.string())
      .prop('actual_hr', Schema.string())
      .prop('assignee_ids', Schema.array().items(Schema.string().format('uuid')))
      .prop('created_at', Schema.string())
      .prop('created_by', Schema.string().format('uuid'))
  ),
};

export const UPDATE_TASK = {
  description: 'Update a task',
  tags: ['PROJECT_TASKS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .prop('taskId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  body: Schema.object()
    .prop('title', Schema.string())
    .prop('description', Schema.string())
    .prop('status', Schema.string().enum(['on-going', 'completed', 'on-hold', 'yet-to-start']))
    .prop('priority', Schema.string().enum(['high', 'medium', 'low']))
    .prop('estimatedHr', Schema.string())
    .prop('actualHr', Schema.string())
    .prop('assigneeIds', Schema.array().items(Schema.string().format('uuid')))
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('taskId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
  ),
};

export const DELETE_TASK = {
  description: 'Delete a task',
  tags: ['PROJECT_TASKS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .prop('taskId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('taskId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
  ),
};

