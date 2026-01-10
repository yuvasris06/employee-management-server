import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getProjectTeamHeadResponses: JSONSchema = Schema.object()
  .prop(
    'projectTeamHeads',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.string().format('uuid'))
        .prop('project_id', Schema.string().format('uuid'))
        .prop('project_name', Schema.anyOf([Schema.string(), Schema.null()]))
        .prop('employee_id', Schema.string().format('uuid'))
        .prop('employee_name', Schema.anyOf([Schema.string(), Schema.null()]))
        .prop('employee_code', Schema.anyOf([Schema.string(), Schema.null()]))
        .prop('employee_email', Schema.anyOf([Schema.string(), Schema.null()]))
        .prop('is_active', Schema.boolean())
        .prop('created_at', Schema.anyOf([Schema.string().format('date-time'), Schema.null()]))
    )
  )
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

export const GET_PROJECT_TEAM_HEADS = {
  description:
    'This schema defines the structure for the GET Project Team Heads API, which retrieves a list of all project team head records.',
  tags: ['PROJECT_TEAM_HEADS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  query: Schema.object()
    .prop(
      'projectId',
      Schema.string().format('uuid').description('Optional project ID to filter team heads')
    )
    .valueOf() as JSONSchema,
  response: makeResponseSchema(getProjectTeamHeadResponses),
};
