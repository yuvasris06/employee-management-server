import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getProjectsResponses: JSONSchema = Schema.object()
  .prop(
    'page',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.string().format('uuid'))
        .prop('workspace_id', Schema.string().format('uuid'))
        .prop('project_name', Schema.string())
        .prop('client_name', Schema.string())
        .prop('project_value', Schema.number())
        // Currency fields (backward compatible)
        .prop(
          'price_type',
          Schema.anyOf([Schema.string(), Schema.null()]).description(
            'Currency name (e.g., USD, EUR) - deprecated, use currency object'
          )
        )
        .prop(
          'price_type_id',
          Schema.anyOf([Schema.integer(), Schema.null()]).description(
            'Currency ID from master_currencies'
          )
        )
        // Status fields (backward compatible)
        .prop(
          'status',
          Schema.anyOf([Schema.string(), Schema.null()]).description(
            'Status name (e.g., On Going, Completed) - deprecated, use statusDetails object'
          )
        )
        .prop(
          'status_id',
          Schema.anyOf([Schema.integer(), Schema.null()]).description(
            'Status ID from master_project_statuses'
          )
        )
        // Priority fields (backward compatible)
        .prop(
          'priority',
          Schema.anyOf([Schema.string(), Schema.null()]).description(
            'Priority name (e.g., High, Medium, Low) - deprecated, use priorityDetails object'
          )
        )
        .prop(
          'priority_id',
          Schema.anyOf([Schema.integer(), Schema.null()]).description(
            'Priority ID from master_project_priorities'
          )
        )
        // Date fields
        .prop('start_date', Schema.anyOf([Schema.string(), Schema.null()]))
        .prop('end_date', Schema.anyOf([Schema.string(), Schema.null()]))
        .prop('deadline', Schema.anyOf([Schema.string(), Schema.null()]))
        .prop('description', Schema.string())
        .prop('completion', Schema.number().minimum(0).maximum(100))
        // Team fields (from junction tables)
        .prop(
          'team_head_ids',
          Schema.array()
            .items(Schema.string().format('uuid'))
            .description('Team head employee IDs from project_team_heads junction table')
        )
        .prop(
          'team_member_ids',
          Schema.array()
            .items(Schema.string().format('uuid'))
            .description('Team member employee IDs from project_team_members junction table')
        )
        .prop(
          'project_manager_ids',
          Schema.array()
            .items(Schema.string().format('uuid'))
            .description('Project manager employee IDs from project_managers junction table')
        )
        .prop(
          'team_head_names',
          Schema.array()
            .items(Schema.string())
            .description('Team head names (resolved from junction table)')
        )
        .prop(
          'team_member_names',
          Schema.array()
            .items(Schema.string())
            .description('Team member names (resolved from junction table)')
        )
        .prop(
          'project_manager_names',
          Schema.array()
            .items(Schema.string())
            .description('Project manager names (resolved from junction table)')
        )
        .prop(
          'team_head_profile_pics',
          Schema.array()
            .items(Schema.anyOf([Schema.string(), Schema.null()]))
            .description('Team head profile pictures (aligned with team_head_names array)')
        )
        .prop(
          'team_member_profile_pics',
          Schema.array()
            .items(Schema.anyOf([Schema.string(), Schema.null()]))
            .description('Team member profile pictures (aligned with team_member_names array)')
        )
        // New format: Full details objects
        .prop(
          'currency',
          Schema.anyOf([
            Schema.object()
              .prop('id', Schema.integer())
              .prop('name', Schema.string())
              .prop('description', Schema.string()),
            Schema.null(),
          ]).description('Full currency details from master_currencies')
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
        .prop('is_active', Schema.boolean())
        .prop('created_at', Schema.string())
        .prop('updated_at', Schema.string())
        .additionalProperties(true)
    )
  )
  .prop('count', Schema.integer())
  .prop('limit', Schema.integer())
  .prop('offset', Schema.integer())
  .prop('totalPages', Schema.integer())
  .prop('totalCount', Schema.integer())
  .prop('previousPage', Schema.anyOf([Schema.integer(), Schema.null()]))
  .prop('currentPage', Schema.integer())
  .prop('nextPage', Schema.anyOf([Schema.integer(), Schema.null()]))
  .prop('previousPageLink', Schema.anyOf([Schema.string(), Schema.null()]))
  .prop('currentPageLink', Schema.string())
  .prop('nextPageLink', Schema.anyOf([Schema.string(), Schema.null()]))
  .prop('firstPageLink', Schema.string())
  .prop('lastPageLink', Schema.string())
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

export const GET_PROJECTS = {
  description:
    'The purpose of this schema is to define the structure and constraints for an API endpoint that gets all projects.',
  tags: ['PROJECTS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  query: Schema.object()
    .prop('offset', Schema.number().minimum(0).maximum(10000).default(0).required())
    .prop('limit', Schema.number().minimum(1).maximum(100).default(10).required())
    .prop('search', Schema.string().maxLength(255))
    .prop('sort', Schema.string())
    .prop(
      'filter',
      Schema.object()
        .prop(
          'status',
          Schema.array().items(
            Schema.string().enum(['on-going', 'completed', 'on-hold', 'yet-to-start'])
          )
        )
        .prop('priority', Schema.array().items(Schema.string().enum(['high', 'medium', 'low'])))
    )
    .valueOf() as JSONSchema,
  response: makeResponseSchema(getProjectsResponses),
};
