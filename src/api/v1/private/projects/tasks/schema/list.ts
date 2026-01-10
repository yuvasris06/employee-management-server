import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const GET_TASKS = {
  description: 'Get all tasks for a project',
  tags: ['PROJECT_TASKS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop(
        'data',
        Schema.array().items(
          Schema.object()
            .prop('id', Schema.string().format('uuid'))
            .prop('project_id', Schema.string().format('uuid'))
            .prop('title', Schema.string())
            .prop('description', Schema.anyOf([Schema.string(), Schema.null()]))
            .prop('status', Schema.anyOf([Schema.string(), Schema.null()]))
            .prop('status_name', Schema.anyOf([Schema.string(), Schema.null()]))
            .prop('status_id', Schema.integer())
            .prop('priority', Schema.anyOf([Schema.string(), Schema.null()]))
            .prop('priority_name', Schema.anyOf([Schema.string(), Schema.null()]))
            .prop('priority_id', Schema.integer())
            .prop('estimated_hr', Schema.anyOf([Schema.string(), Schema.null()]))
            .prop('actual_hr', Schema.anyOf([Schema.string(), Schema.null()]))
            .prop('assigned_to', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
            .prop('assigned_to_name', Schema.anyOf([Schema.string(), Schema.null()]))
            .prop(
              'assigned_to_profile_pic',
              Schema.anyOf([Schema.string(), Schema.null()]).description(
                'Assignee profile picture URL'
              )
            )
            .prop('created_by_name', Schema.anyOf([Schema.string(), Schema.null()]))
            .prop('created_at', Schema.anyOf([Schema.string(), Schema.null()]))
            .prop('created_by', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
            .additionalProperties(true)
        )
      )
      .prop('meta', Schema.object().prop('message', Schema.string()).additionalProperties(true))
      .additionalProperties(true)
  ),
};
