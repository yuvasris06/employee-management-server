import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const DELETE_EMPLOYEE = {
  description: 'Soft delete an employee by ID',
  tags: ['EMPLOYEES'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('id', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  body: Schema.object()
    .prop('workspaceId', Schema.string().format('uuid'))
    .prop('deleted_by', Schema.string().format('uuid'))
    .valueOf() as JSONSchema,

  response: makeResponseSchema(
    Schema.object()
      .prop('employeeId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
  ),
};
