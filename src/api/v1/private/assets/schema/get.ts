import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getAssetsResponses: JSONSchema = Schema.object()
  .prop(
    'page',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.string().format('uuid'))
        .prop('assetTag', Schema.string())
        .prop('name', Schema.string())
        .prop('modelName', Schema.string())
        .prop('category', Schema.string())
        .prop('assetType', Schema.string())
        .prop('condition', Schema.string())
        .prop('assignedTo', Schema.string().description('Employee name assigned to the asset'))
        .prop(
          'profilePic',
          Schema.anyOf([Schema.string(), Schema.null()]).description('Employee profile picture URL')
        )
        .prop('department', Schema.string())
        .prop('assignedFrom', Schema.string())
        .prop('purchaseDate', Schema.string())
        .prop('remarks', Schema.string())
        .prop('status', Schema.string())
        .prop('amount', Schema.number())
        .prop('value', Schema.number())
        .additionalProperties(true)
    )
  )
  .prop('count', Schema.integer())
  .prop('limit', Schema.integer())
  .prop('offset', Schema.integer())
  .prop('totalPages', Schema.integer())
  .prop('totalCount', Schema.integer())
  .prop('previousPage', Schema.anyOf([Schema.integer(), Schema.null()]))
  .prop('currentPage', Schema.integer())
  .prop('nextPage', Schema.anyOf([Schema.integer(), Schema.null()]))
  .prop('previousPageLink', Schema.anyOf([Schema.string(), Schema.null()]))
  .prop('currentPageLink', Schema.string())
  .prop('nextPageLink', Schema.anyOf([Schema.string(), Schema.null()]))
  .prop('firstPageLink', Schema.string())
  .prop('lastPageLink', Schema.string())
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

export const GET_ASSETS = {
  description:
    'The purpose of this schema is to define the structure and constraints for an API endpoint that gets all assets.',
  tags: ['ASSETS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  query: Schema.object()
    .prop('offset', Schema.number().minimum(0).required())
    .prop('limit', Schema.number().minimum(1).required())
    .prop('search', Schema.string().maxLength(255))
    .prop('sort', Schema.string())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(getAssetsResponses),
};
