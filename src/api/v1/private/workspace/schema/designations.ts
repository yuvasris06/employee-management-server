import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const item = Schema.object().prop('id', Schema.number()).prop('name', Schema.string());

const designationsResponse: JSONSchema = Schema.object()
  .prop('designations', Schema.array().items(item))
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

export const GET_DESIGNATIONS = {
  description: 'Returns designations mapped to the workspace.',
  tags: ['WORKSPACE'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  response: makeResponseSchema(designationsResponse),
};


