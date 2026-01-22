import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

// Define tree item schema - using additionalProperties to allow recursive structure
// The children array will contain objects of the same structure (recursive)
// Note: The response is wrapped in { data: [...] } by handleResponse
const getOrgUnitTreeResponse: JSONSchema = Schema.object()
  .prop(
    'data',
    Schema.array()
      .items(
        Schema.object()
          .prop('id', Schema.string().format('uuid'))
          .prop('name', Schema.string())
          .prop('description', Schema.anyOf([Schema.string(), Schema.null()]))
          .prop('parent_org_unit_id', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
          .prop('children', Schema.array().items(Schema.object().additionalProperties(true)))
          .additionalProperties(true)
      )
  )
  .prop('meta', Schema.object().prop('message', Schema.string()).additionalProperties(true))
  .additionalProperties(true)
  .valueOf() as JSONSchema;

export const GET_ORG_UNIT_TREE = {
  description: 'Get organizational unit tree (hierarchical structure)',
  tags: ['ORG_UNITS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  response: makeResponseSchema(getOrgUnitTreeResponse),
};
