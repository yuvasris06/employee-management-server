import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const viewProjectResponse: JSONSchema = Schema.object()
  .prop('id', Schema.string().format('uuid'))
  .prop('projectName', Schema.string().description('Project name'))
  .prop('clientName', Schema.anyOf([Schema.string(), Schema.null()]).description('Client name'))
  .prop('projectValue', Schema.anyOf([Schema.number(), Schema.null()]).description('Project value'))
  .prop('startDate', Schema.anyOf([Schema.string(), Schema.null()]).description('Start date'))
  .prop('endDate', Schema.anyOf([Schema.string(), Schema.null()]).description('End date'))
  .prop('deadline', Schema.anyOf([Schema.string(), Schema.null()]).description('Deadline'))
  .prop('description', Schema.anyOf([Schema.string(), Schema.null()]).description('Description'))
  .prop('completion', Schema.number().minimum(0).maximum(100).description('Completion percentage'))
  .prop(
    'createdBy',
    Schema.anyOf([Schema.string().format('uuid'), Schema.null()]).description(
      'Employee ID who created the project'
    )
  )
  .prop(
    'createdByName',
    Schema.anyOf([Schema.string(), Schema.null()]).description(
      'Name of the employee who created the project'
    )
  )
  .prop(
    'createdByProfilePic',
    Schema.anyOf([Schema.string(), Schema.null()]).description(
      'Profile picture URL of the employee who created the project'
    )
  )
  .prop(
    'created_at',
    Schema.anyOf([Schema.string(), Schema.null()]).description('Project creation timestamp')
  )
  .prop(
    'updatedBy',
    Schema.anyOf([Schema.string().format('uuid'), Schema.null()]).description(
      'Employee ID who last updated the project'
    )
  )
  .prop(
    'updated_at',
    Schema.anyOf([Schema.string(), Schema.null()]).description('Project last update timestamp')
  )
  // Currency fields (backward compatible)
  .prop(
    'currency',
    Schema.anyOf([Schema.string(), Schema.null()]).description(
      'Currency name (e.g., USD, EUR) - deprecated, use currencyDetails object'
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
    ]).description('Full currency details from master_currencies')
  )
  // Status fields (backward compatible)
  .prop(
    'status',
    Schema.anyOf([Schema.string(), Schema.null()]).description(
      'Status name (e.g., On Going, Completed) - deprecated, use statusDetails object'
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
    ]).description('Full status details from master_project_statuses')
  )
  // Priority fields (backward compatible)
  .prop(
    'priority',
    Schema.anyOf([Schema.string(), Schema.null()]).description(
      'Priority name (e.g., High, Medium, Low) - deprecated, use priorityDetails object'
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
    ]).description('Full priority details from master_project_priorities')
  )
  // Team arrays (from junction tables with employee details)
  .prop(
    'teamMembers',
    Schema.array()
      .items(
        Schema.object()
          .prop('id', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
          .prop('name', Schema.anyOf([Schema.string(), Schema.null()]))
          .prop('email', Schema.anyOf([Schema.string(), Schema.null()]))
          .prop(
            'profilePic',
            Schema.anyOf([Schema.string(), Schema.null()]).description(
              'Employee profile picture URL'
            )
          )
      )
      .description('Team members with employee details from project_team_members junction table')
  )
  .prop(
    'teamHeads',
    Schema.array()
      .items(
        Schema.object()
          .prop('id', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
          .prop('name', Schema.anyOf([Schema.string(), Schema.null()]))
          .prop('email', Schema.anyOf([Schema.string(), Schema.null()]))
          .prop(
            'profilePic',
            Schema.anyOf([Schema.string(), Schema.null()]).description(
              'Employee profile picture URL'
            )
          )
      )
      .description('Team heads with employee details from project_team_heads junction table')
  )
  .prop(
    'projectManagers',
    Schema.array()
      .items(
        Schema.object()
          .prop('id', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
          .prop('name', Schema.anyOf([Schema.string(), Schema.null()]))
          .prop('email', Schema.anyOf([Schema.string(), Schema.null()]))
          .prop(
            'profilePic',
            Schema.anyOf([Schema.string(), Schema.null()]).description(
              'Employee profile picture URL'
            )
          )
      )
      .description('Project managers with employee details from project_managers junction table')
  )
  .additionalProperties(true)
  .valueOf() as JSONSchema;

export const VIEW_PROJECT = {
  description: 'Get a single project by ID',
  tags: ['PROJECTS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('id', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(viewProjectResponse),
};
