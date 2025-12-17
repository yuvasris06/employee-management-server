import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const EDIT_ASSET = {
  description: 'Edit an asset by ID with all related information (transactional)',
  tags: ['ASSETS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('id', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  body: Schema.object()
    // Asset Basic Details (all optional for partial updates)
    .prop('assetName', Schema.string())
    .prop('modelName', Schema.string())
    .prop('category', Schema.string())
    .prop('assetType', Schema.string())
    .prop('uniqueId', Schema.string())
    .prop('assignedFrom', Schema.string().format('date'))
    .prop('amount', Schema.number())
    .prop('identificationName', Schema.string())
    .prop('identificationType', Schema.string())
    .prop('remark', Schema.string())
    .prop('condition', Schema.string())

    // Asset Assignment
    .prop('assignedTo', Schema.string().format('uuid'))
    .prop('maintainedBy', Schema.string().format('uuid'))
    .prop('assignedBy', Schema.string().format('uuid'))
    .prop('assignedUntil', Schema.string().format('date'))

    // Asset Images (replace all images)
    .prop(
      'images',
      Schema.array().items(
        Schema.object()
          .prop('documentUrl', Schema.string().format('uri').required())
          .prop('metaData', Schema.object())
      )
    )
    .valueOf() as JSONSchema,

  response: makeResponseSchema(
    Schema.object()
      .prop('assetId', Schema.string().format('uuid'))
      .prop('assetTag', Schema.string())
      .prop('message', Schema.string())
  ),
};

