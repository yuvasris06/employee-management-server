import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const viewOrgUnitResponse: JSONSchema = Schema.object()
  .prop('id', Schema.string().format('uuid'))
  .prop('workspace_id', Schema.string().format('uuid'))
  .prop('parent_org_unit_id', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
  .prop('name', Schema.string())
  .prop('description', Schema.string())
  .prop('is_active', Schema.boolean())
  .prop('created_at', Schema.string())
  .prop('updated_at', Schema.string())
  .prop('created_by', Schema.string().format('uuid'))
  .prop('updated_by', Schema.string().format('uuid'))
  .prop(
    'parent_org_unit',
    Schema.anyOf([
      Schema.object()
        .prop('id', Schema.string())
        .prop('name', Schema.string())
        .prop('description', Schema.string()),
      Schema.null(),
    ])
  )
  .prop(
    'org_unit_heads',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.string().format('uuid'))
        .prop('employee_id', Schema.string().format('uuid'))
        .prop('effective_from', Schema.string())
        .prop('effective_to', Schema.anyOf([Schema.string(), Schema.null()]))
        .prop(
          'employee',
          Schema.object()
            .prop('id', Schema.string().format('uuid'))
            .prop('name', Schema.string())
            .prop('email', Schema.string())
            .prop('profile_pic', Schema.anyOf([Schema.string(), Schema.null()]))
        )
    )
  )
  .prop(
    'org_unit_employees',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.string().format('uuid'))
        .prop('employee_id', Schema.string().format('uuid'))
        .prop('is_primary', Schema.boolean())
        .prop('effective_from', Schema.string())
        .prop('effective_to', Schema.anyOf([Schema.string(), Schema.null()]))
        .prop(
          'employee',
          Schema.object()
            .prop('id', Schema.string().format('uuid'))
            .prop('name', Schema.string())
            .prop('email', Schema.string())
            .prop('profile_pic', Schema.anyOf([Schema.string(), Schema.null()]))
        )
    )
  )
  .additionalProperties(true)
  .valueOf() as JSONSchema;

export const VIEW_ORG_UNIT = {
  description: 'Get a single organizational unit by ID',
  tags: ['ORG_UNITS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('id', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(viewOrgUnitResponse),
};
