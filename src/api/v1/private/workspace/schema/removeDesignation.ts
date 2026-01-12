import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

export const REMOVE_DESIGNATION = {
  description: 'Remove a designation from workspace',
  tags: ['WORKSPACE'],
  params: Schema.object()
    .prop('id', Schema.string().required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('message', Schema.string())
  ),
};

export default { REMOVE_DESIGNATION };
