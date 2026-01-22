import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getOrgUnitsResponses: JSONSchema = Schema.object()
  .prop(
    'page',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.string().format('uuid'))
        .prop('workspace_id', Schema.string().format('uuid'))
        .prop('parent_org_unit_id', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
        .prop('name', Schema.string())
        .prop('description', Schema.string())
        .prop('is_active', Schema.boolean())
        .prop('created_at', Schema.string())
        .prop('updated_at', Schema.string())
        .prop(
          'parent_org_unit',
          Schema.anyOf([
            Schema.object().prop('id', Schema.string()).prop('name', Schema.string()),
            Schema.null(),
          ])
        )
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

export const GET_ORG_UNITS = {
  description: 'Get all organizational units with pagination and search',
  tags: ['ORG_UNITS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  query: Schema.object()
    .prop('offset', Schema.number().minimum(0).default(0))
    .prop('limit', Schema.number().minimum(1).default(10))
    .prop('search', Schema.string().maxLength(255))
    .prop('sort', Schema.string().enum(['asc', 'desc']))
    .prop('parentOrgUnitId', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
    .valueOf() as JSONSchema,
  response: makeResponseSchema(getOrgUnitsResponses),
};
