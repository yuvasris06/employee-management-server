import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const deleteDesignationResponse: JSONSchema = Schema.object()
  .prop('id', Schema.string().format('uuid'))
  .prop('message', Schema.string())
  .valueOf() as JSONSchema;

export const DELETE = {
  description: 'Delete designation from workspace',
  tags: ['SETTINGS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('id', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(deleteDesignationResponse),
};
