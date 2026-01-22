import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const item = Schema.object()
  .prop('id', Schema.number())
  .prop('name', Schema.string())
  .prop('description', Schema.string().raw({ nullable: true }))
  .prop('workspaceDepartmentId', Schema.string().format('uuid'))
  .prop('createdOn', Schema.string().format('date-time').raw({ nullable: true }))
  .prop('updatedOn', Schema.string().format('date-time').raw({ nullable: true }));

const departmentsResponse: JSONSchema = Schema.object()
  .prop('departments', Schema.array().items(item))
  .valueOf() as JSONSchema;

export const GET_DEPARTMENTS = {
  description: 'Returns departments mapped to the workspace.',
  tags: ['WORKSPACE'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  response: makeResponseSchema(departmentsResponse),
};
