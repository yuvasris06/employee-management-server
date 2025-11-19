import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getWorkspaceResponses: JSONSchema = Schema.object()
  .prop('workspaceLogo', Schema.string().anyOf([Schema.string(), Schema.null()]))
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

export const GET_LOGO = {
  description:
    'Returns the workspace logo for the provided workspace id.',
  tags: ['WORKSPACE'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  response: makeResponseSchema(getWorkspaceResponses),
};
