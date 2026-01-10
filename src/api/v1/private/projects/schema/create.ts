import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const CREATE_PROJECT = {
  description: 'Create a new project',
  tags: ['PROJECTS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  body: Schema.object()
    .prop(
      'projectName',
      Schema.string()
        .minLength(1)
        .maxLength(255)
        .pattern(/^[a-zA-Z0-9\s\-_]+$/)
        .required()
        .description(
          'Project name (1-255 characters, alphanumeric, spaces, hyphens, underscores only)'
        )
    )
    .prop(
      'clientName',
      Schema.string()
        .maxLength(255)
        .pattern(/^[a-zA-Z0-9\s\-_]*$/)
        .description('Client name (optional, max 255 characters)')
    )
    .prop(
      'projectValue',
      Schema.number()
        .minimum(0)
        .maximum(999999999.99)
        .description('Project value (non-negative number, max 999,999,999.99)')
    )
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
        .minItems(1)
        .required()
        .description('Array of at least one team head employee ID')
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
          .prop(
            'currency',
            Schema.object().prop('id', Schema.integer()).prop('name', Schema.string())
          )
          .prop(
            'status',
            Schema.object().prop('id', Schema.integer()).prop('name', Schema.string())
          )
          .prop(
            'priority',
            Schema.object().prop('id', Schema.integer()).prop('name', Schema.string())
          )
          .prop('teamMembers', Schema.array())
          .prop('teamHeads', Schema.array())
          .prop('projectManagers', Schema.array())
      )
  ),
};
