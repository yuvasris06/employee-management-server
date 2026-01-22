import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const addDepartmentBody: JSONSchema = Schema.object()
  .prop('departmentId', Schema.number())
  .prop('name', Schema.string().minLength(2).maxLength(100))
  .prop('description', Schema.string().maxLength(255))
  .valueOf() as JSONSchema;

const addDepartmentResponse: JSONSchema = Schema.object()
  .prop('id', Schema.string().format('uuid').required())
  .prop('workspace_id', Schema.string().format('uuid'))
  .prop('department_id', Schema.number())
  .prop('is_active', Schema.boolean())
  .prop('is_deleted', Schema.boolean())
  .prop('created_by', Schema.string().format('uuid'))
  .prop('created_at', Schema.string().format('date-time'))
  .prop('updated_by', Schema.string().format('uuid'))
  .prop('updated_at', Schema.string().format('date-time'))
  .valueOf() as JSONSchema;

export const ADD_DEPARTMENT = {
  description: 'Adds a department to the workspace.',
  tags: ['WORKSPACE'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  body: addDepartmentBody,
  response: makeResponseSchema(addDepartmentResponse),
};
