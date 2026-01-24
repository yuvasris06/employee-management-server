import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const createDesignationBody: JSONSchema = Schema.object()
  .prop('designationId', Schema.number().raw({ nullable: true }))
  .prop('name', Schema.string().raw({ nullable: true }))
  .prop('description', Schema.string().raw({ nullable: true }))
  .valueOf() as JSONSchema;

const createDesignationResponse: JSONSchema = Schema.object()
  .prop('workspaceDesignationId', Schema.string().format('uuid'))
  .prop('message', Schema.string())
  .valueOf() as JSONSchema;

export const CREATE = {
  description: 'Create or add designation to workspace',
  tags: ['SETTINGS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  body: createDesignationBody,
  response: makeResponseSchema(createDesignationResponse),
};
