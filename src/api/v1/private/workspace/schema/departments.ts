import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const item = Schema.object()
  .prop('id', Schema.number())
  .prop('name', Schema.string())
  .prop('workspaceDepartmentId', Schema.string().format('uuid'));

const departmentsResponse: JSONSchema = Schema.object()
  .prop('departments', Schema.array().items(item))
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

export const GET_DEPARTMENTS = {
  description: 'Returns departments mapped to the workspace.',
  tags: ['WORKSPACE'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  response: makeResponseSchema(departmentsResponse),
};
