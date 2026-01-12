import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const addDesignationBody: JSONSchema = Schema.object()
  .prop('designationId', Schema.number().required())
  .valueOf() as JSONSchema;

const addDesignationResponse: JSONSchema = Schema.object()
  .prop('id', Schema.string().format('uuid').required())
  .prop('workspace_id', Schema.string().format('uuid'))
  .prop('designation_id', Schema.number())
  .prop('is_active', Schema.boolean())
  .prop('is_deleted', Schema.boolean())
  .prop('created_by', Schema.string().format('uuid'))
  .prop('created_at', Schema.string().format('date-time'))
  .prop('updated_by', Schema.string().format('uuid'))
  .prop('updated_at', Schema.string().format('date-time'))
  .valueOf() as JSONSchema;

export const ADD_DESIGNATION = {
  description: 'Adds a designation to the workspace.',
  tags: ['WORKSPACE'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  body: addDesignationBody,
  response: makeResponseSchema(addDesignationResponse),
};
