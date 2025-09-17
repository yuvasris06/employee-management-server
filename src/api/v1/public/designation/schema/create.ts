import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

export const CREATE = {
  description: 'Create a new designation',
  tags: ['DESIGNATIONS'],
  body: Schema.object()
    .prop('name', Schema.string().minLength(2).maxLength(100).required())
    .prop('description', Schema.string().maxLength(255))
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('id', Schema.integer())
      .prop('name', Schema.string())
      .prop('description', Schema.string())
  ),
};

export default { CREATE };
