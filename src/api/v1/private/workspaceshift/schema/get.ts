import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getWorkspaceShiftResponses: JSONSchema = Schema.object()
  .prop(
    'workspaceShifts',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.string())
        .prop('workspace_id', Schema.string())
        .prop('name', Schema.string())
        .prop('description', Schema.string())
        .prop('start_time', Schema.string())
        .prop('end_time', Schema.string())
        .prop('is_active', Schema.boolean())
    )
  )
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

export const GET_WORKSPACE_SHIFT = {
  description: 'Get all workspace shifts',
  tags: ['WORKSPACE_SHIFT'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  response: makeResponseSchema(getWorkspaceShiftResponses),
};
