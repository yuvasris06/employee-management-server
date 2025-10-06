import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getWorkspaceResponses: JSONSchema = Schema.object()
  .prop('workspaceLogo', Schema.string().anyOf([Schema.string(), Schema.null()]))
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

export const GET_LOGO = {
  description:
    'The purpose of this schema is to define the structure and constraints for an API endpoint that gets all departments.',
  tags: ['WORKSPACE'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  response: makeResponseSchema(getWorkspaceResponses),
};
