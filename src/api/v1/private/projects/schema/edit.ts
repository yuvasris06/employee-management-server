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
    .prop('priceType', Schema.string())
    .prop('startDate', Schema.string().format('date-time'))
    .prop('endDate', Schema.string().format('date-time'))
    .prop('deadline', Schema.string().format('date-time'))
    .prop('status', Schema.string().enum(['on-going', 'completed', 'on-hold', 'yet-to-start']))
    .prop('priority', Schema.string().enum(['high', 'medium', 'low']))
    .prop('description', Schema.string())
    .prop('completion', Schema.number().minimum(0).maximum(100))
    .prop('teamHeadIds', Schema.array().items(Schema.string().format('uuid')))
    .prop('teamMemberIds', Schema.array().items(Schema.string().format('uuid')))
    .prop('projectManagerIds', Schema.array().items(Schema.string().format('uuid')))
    .valueOf() as JSONSchema,

  response: makeResponseSchema(
    Schema.object()
      .prop('projectId', Schema.string().format('uuid'))
      .prop('workspaceId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
  ),
};

