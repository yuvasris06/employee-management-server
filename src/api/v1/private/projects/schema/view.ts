import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const viewProjectResponse: JSONSchema = Schema.object()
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
  .prop('is_active', Schema.boolean())
  .prop('created_at', Schema.string())
  .prop('updated_at', Schema.string())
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

