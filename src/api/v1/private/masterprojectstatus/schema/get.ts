import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getMasterProjectStatusResponses: JSONSchema = Schema.object()
  .prop(
    'masterProjectStatuses',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.number())
        .prop('name', Schema.string().description('Project status name'))
        .prop('description', Schema.string().description('Description of the project status'))
        .prop('is_active', Schema.boolean().description('Indicates if project status is active'))
    )
  )
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

export const GET_MASTER_PROJECT_STATUS = {
  description:
    'This schema defines the structure for the GET Master Project Status API, which retrieves a list of all project status records.',
  tags: ['MASTER_PROJECT_STATUS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  response: makeResponseSchema(getMasterProjectStatusResponses),
};
