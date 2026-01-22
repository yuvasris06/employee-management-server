import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const deleteOrgUnitResponse: JSONSchema = Schema.object()
  .prop('message', Schema.string())
  .valueOf() as JSONSchema;

export const DELETE_ORG_UNIT = {
  description: 'Delete an organizational unit',
  tags: ['ORG_UNITS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('id', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(deleteOrgUnitResponse),
};
