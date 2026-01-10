import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const EDIT_PROJECT = {
  description: 'Update an existing project',
  tags: ['PROJECTS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('id', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  body: Schema.object()
    .prop('projectName', Schema.string())
    .prop('clientName', Schema.string())
    .prop('projectValue', Schema.number().minimum(0))
    // New format (preferred)
    .prop('priceTypeId', Schema.integer().description('Currency ID from master_currencies table'))
    .prop('statusId', Schema.integer().description('Status ID from master_project_statuses table'))
    .prop(
      'priorityId',
      Schema.integer().description('Priority ID from master_project_priorities table')
    )
    // Old format (for backward compatibility - will be mapped to IDs)
    .prop(
      'priceType',
      Schema.string().description(
        'Deprecated: Currency name/type (will be mapped to priceTypeId). Accepts: USD, EUR, INR, fixed, hourly, etc.'
      )
    )
    .prop(
      'status',
      Schema.string().description(
        'Deprecated: Status string (will be mapped to statusId). Accepts: on-going, on-going, in-progress, in_progress, completed, on-hold, on_hold, yet-to-start, yet_to_start'
      )
    )
    .prop(
      'priority',
      Schema.string().description(
        'Deprecated: Priority string (will be mapped to priorityId). Accepts: high, medium, low'
      )
    )
    .prop('startDate', Schema.string().format('date-time'))
    .prop('endDate', Schema.string().format('date-time'))
    .prop('deadline', Schema.string().format('date-time'))
    .prop('description', Schema.string())
    .prop('completion', Schema.number().minimum(0).maximum(100))
    .prop(
      'teamHeadIds',
      Schema.array()
        .items(Schema.string().format('uuid'))
        .description('Array of employee IDs for team heads')
    )
    .prop(
      'teamMemberIds',
      Schema.array()
        .items(Schema.string().format('uuid'))
        .description('Array of employee IDs for team members')
    )
    .prop(
      'projectManagerIds',
      Schema.array()
        .items(Schema.string().format('uuid'))
        .description('Array of employee IDs for project managers')
    )
    .valueOf() as JSONSchema,

  response: makeResponseSchema(
    Schema.object()
      .prop('projectId', Schema.string().format('uuid'))
      .prop('workspaceId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
      .prop(
        'project',
        Schema.object()
          .prop('id', Schema.string().format('uuid'))
          .prop('projectName', Schema.string())
          .prop('clientName', Schema.anyOf([Schema.string(), Schema.null()]))
          .prop('projectValue', Schema.anyOf([Schema.number(), Schema.null()]))
          .prop('startDate', Schema.anyOf([Schema.string(), Schema.null()]))
          .prop('endDate', Schema.anyOf([Schema.string(), Schema.null()]))
          .prop('deadline', Schema.anyOf([Schema.string(), Schema.null()]))
          .prop('description', Schema.anyOf([Schema.string(), Schema.null()]))
          .prop('completion', Schema.number().minimum(0).maximum(100))
          .prop(
            'currency',
            Schema.anyOf([Schema.string(), Schema.null()]).description(
              'Currency name (e.g., USD, EUR)'
            )
          )
          .prop(
            'currencyDetails',
            Schema.anyOf([
              Schema.object()
                .prop('id', Schema.integer())
                .prop('name', Schema.string())
                .prop('description', Schema.string()),
              Schema.null(),
            ])
          )
          .prop(
            'status',
            Schema.anyOf([Schema.string(), Schema.null()]).description(
              'Status name (e.g., On Going, Completed)'
            )
          )
          .prop(
            'statusDetails',
            Schema.anyOf([
              Schema.object()
                .prop('id', Schema.integer())
                .prop('name', Schema.string())
                .prop('description', Schema.string()),
              Schema.null(),
            ])
          )
          .prop(
            'priority',
            Schema.anyOf([Schema.string(), Schema.null()]).description(
              'Priority name (e.g., High, Medium, Low)'
            )
          )
          .prop(
            'priorityDetails',
            Schema.anyOf([
              Schema.object()
                .prop('id', Schema.integer())
                .prop('name', Schema.string())
                .prop('description', Schema.string()),
              Schema.null(),
            ])
          )
          .prop(
            'teamMembers',
            Schema.array().items(
              Schema.object()
                .prop('id', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
                .prop('name', Schema.anyOf([Schema.string(), Schema.null()]))
                .prop('email', Schema.anyOf([Schema.string(), Schema.null()]))
            )
          )
          .prop(
            'teamHeads',
            Schema.array().items(
              Schema.object()
                .prop('id', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
                .prop('name', Schema.anyOf([Schema.string(), Schema.null()]))
                .prop('email', Schema.anyOf([Schema.string(), Schema.null()]))
            )
          )
          .prop(
            'projectManagers',
            Schema.array().items(
              Schema.object()
                .prop('id', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
                .prop('name', Schema.anyOf([Schema.string(), Schema.null()]))
                .prop('email', Schema.anyOf([Schema.string(), Schema.null()]))
            )
          )
          .additionalProperties(true)
      )
  ),
};
