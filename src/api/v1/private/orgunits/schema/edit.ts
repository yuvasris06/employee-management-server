import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const editOrgUnitResponse: JSONSchema = Schema.object()
  .prop('message', Schema.string())
  .valueOf() as JSONSchema;

export const EDIT_ORG_UNIT = {
  description: 'Update an existing organizational unit',
  tags: ['ORG_UNITS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('id', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  body: Schema.object()
    .prop('name', Schema.string().minLength(1).maxLength(255))
    .prop('description', Schema.string().maxLength(255))
    .prop('parentOrgUnitId', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
    .prop('isActive', Schema.boolean())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(editOrgUnitResponse),
};
