import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getMasterUserRoleResponses: JSONSchema = Schema.object()
  .prop(
    'masterUserRoles',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.number().description('Unique identifier for the role'))
        .prop('name', Schema.string().description('Name of the user role'))
        .prop('description', Schema.string().description('Description of the role'))
        .prop('is_active', Schema.boolean().description('Indicates if the role is active'))
        .prop(
          'created_at',
          Schema.string().format('date-time').description('Role creation timestamp')
        )
        .prop(
          'updated_at',
          Schema.string().format('date-time').description('Last updated timestamp')
        )
    )
  )
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

export const GET_MASTER_USER_ROLES = {
  description:
    'This schema defines the structure for the GET Master User Role API, which retrieves a list of all user roles.',
  tags: ['MASTER_USER_ROLE'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  response: makeResponseSchema(getMasterUserRoleResponses),
};
