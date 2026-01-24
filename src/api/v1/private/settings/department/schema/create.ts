import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const createDepartmentBody: JSONSchema = Schema.object()
  .prop('departmentId', Schema.number().raw({ nullable: true }))
  .prop('name', Schema.string().raw({ nullable: true }))
  .prop('description', Schema.string().raw({ nullable: true }))
  .valueOf() as JSONSchema;

const createDepartmentResponse: JSONSchema = Schema.object()
  .prop('workspaceDepartmentId', Schema.string().format('uuid'))
  .prop('message', Schema.string())
  .valueOf() as JSONSchema;

export const CREATE = {
  description: 'Create or add department to workspace',
  tags: ['SETTINGS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  body: createDepartmentBody,
  response: makeResponseSchema(createDepartmentResponse),
};
