import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const DELETE_ASSET = {
  description: 'Soft delete an asset by ID (also soft deletes related images and assignments)',
  tags: ['ASSETS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('id', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,

  response: makeResponseSchema(
    Schema.object()
      .prop('assetId', Schema.string().format('uuid'))
      .prop('workspaceId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
  ),
};

