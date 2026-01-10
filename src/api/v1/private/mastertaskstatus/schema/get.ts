import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getMasterTaskStatusResponses: JSONSchema = Schema.object()
  .prop(
    'masterTaskStatuses',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.number())
        .prop('name', Schema.string().description('Task status name'))
        .prop('description', Schema.string().description('Description of the task status'))
        .prop('is_active', Schema.boolean().description('Indicates if task status is active'))
    )
  )
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

export const GET_MASTER_TASK_STATUS = {
  description:
    'This schema defines the structure for the GET Master Task Status API, which retrieves a list of all task status records.',
  tags: ['MASTER_TASK_STATUS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  response: makeResponseSchema(getMasterTaskStatusResponses),
};
