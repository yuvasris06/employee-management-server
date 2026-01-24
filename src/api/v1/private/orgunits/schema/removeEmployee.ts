import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const removeEmployeeResponse: JSONSchema = Schema.object()
  .prop('employeeId', Schema.string().format('uuid'))
  .prop('message', Schema.string())
  .valueOf() as JSONSchema;

export const REMOVE_EMPLOYEE_FROM_ORG_STRUCTURE = {
  description: 'Remove an employee from org structure and soft delete employee (removes from org chart and employee list)',
  tags: ['ORG_UNITS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('employeeId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  body: Schema.object()
    .prop('workspaceId', Schema.string().format('uuid'))
    .valueOf() as JSONSchema,
  response: makeResponseSchema(removeEmployeeResponse),
};
