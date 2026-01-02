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
        .prop('price_type', Schema.string())
        .prop('start_date', Schema.anyOf([Schema.string(), Schema.null()]))
        .prop('end_date', Schema.anyOf([Schema.string(), Schema.null()]))
        .prop('deadline', Schema.anyOf([Schema.string(), Schema.null()]))
        .prop('status', Schema.string().enum(['on-going', 'completed', 'on-hold', 'yet-to-start']))
        .prop('priority', Schema.string().enum(['high', 'medium', 'low']))
        .prop('description', Schema.string())
        .prop('completion', Schema.number().minimum(0).maximum(100))
        .prop('team_head_ids', Schema.array().items(Schema.string().format('uuid')))
        .prop('team_member_ids', Schema.array().items(Schema.string().format('uuid')))
        .prop('project_manager_ids', Schema.array().items(Schema.string().format('uuid')))
        .prop(
          'team_head_names',
          Schema.array()
            .items(Schema.string())
            .description('Team head names (resolved from team_head_ids)')
        )
        .prop(
          'team_member_names',
          Schema.array()
            .items(Schema.string())
            .description('Team member names (resolved from team_member_ids)')
        )
        .prop(
          'project_manager_names',
          Schema.array()
            .items(Schema.string())
            .description('Project manager names (resolved from project_manager_ids)')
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
    .prop('offset', Schema.number().minimum(0).required())
    .prop('limit', Schema.number().minimum(1).required())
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
