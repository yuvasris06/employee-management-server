import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const item = Schema.object()
  .prop('id', Schema.number())
  .prop('name', Schema.string())
  .prop('description', Schema.string().raw({ nullable: true }))
  .prop('workspaceDesignationId', Schema.string().format('uuid'))
  .prop('createdOn', Schema.string().format('date-time').raw({ nullable: true }))
  .prop('updatedOn', Schema.string().format('date-time').raw({ nullable: true }));

const designationsResponse: JSONSchema = Schema.object()
  .prop('designations', Schema.array().items(item))
  .valueOf() as JSONSchema;

export const GET_DESIGNATIONS = {
  description: 'Returns designations mapped to the workspace.',
  tags: ['WORKSPACE'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  response: makeResponseSchema(designationsResponse),
};
