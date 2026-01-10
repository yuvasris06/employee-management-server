import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getMasterProjectPriorityResponses: JSONSchema = Schema.object()
  .prop(
    'masterProjectPriorities',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.number())
        .prop('name', Schema.string().description('Project priority name'))
        .prop('description', Schema.string().description('Description of the project priority'))
        .prop('is_active', Schema.boolean().description('Indicates if project priority is active'))
    )
  )
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

export const GET_MASTER_PROJECT_PRIORITY = {
  description:
    'This schema defines the structure for the GET Master Project Priority API, which retrieves a list of all project priority records.',
  tags: ['MASTER_PROJECT_PRIORITY'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  response: makeResponseSchema(getMasterProjectPriorityResponses),
};
