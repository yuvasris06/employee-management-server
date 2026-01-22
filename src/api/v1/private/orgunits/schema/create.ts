import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const createOrgUnitResponse: JSONSchema = Schema.object()
  .prop('orgUnitId', Schema.string().format('uuid'))
  .prop('message', Schema.string())
  .valueOf() as JSONSchema;

export const CREATE_ORG_UNIT = {
  description: 'Create a new organizational unit',
  tags: ['ORG_UNITS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  body: Schema.object()
    .prop('name', Schema.string().minLength(1).maxLength(255).required())
    .prop('description', Schema.string().maxLength(255))
    .prop('parentOrgUnitId', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
    .prop('unitType', Schema.string().enum(['ROLE', 'DEPARTMENT', 'TEAM', 'DIVISION']))
    .prop('displayAsPersonCard', Schema.boolean())
    .prop('hierarchyLevel', Schema.integer().minimum(0))
    .prop('metadata', Schema.object().additionalProperties(true))
    .valueOf() as JSONSchema,
  response: makeResponseSchema(createOrgUnitResponse),
};
