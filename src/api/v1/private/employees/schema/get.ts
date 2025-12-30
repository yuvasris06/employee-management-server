import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getEmployeesResponses: JSONSchema = Schema.object()
  .prop(
    'page',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.string().format('uuid'))
        .prop(
          'user_id',
          Schema.string().format('uuid').description('User ID from auth.users for asset assignment')
        )
        .prop(
          'userId',
          Schema.string().format('uuid').description('User ID alias for frontend compatibility')
        )
        .prop('name', Schema.string())
        .prop('email', Schema.string())
        .prop('mobile_number', Schema.string())
        .prop('profile_pic', Schema.string())
        .prop('joiningDate', Schema.string())
        .prop('workEmail', Schema.string())
        .prop('employeeCode', Schema.string())
        .prop(
          'department',
          Schema.object().prop('id', Schema.number()).prop('name', Schema.string())
        )
        .prop(
          'designation',
          Schema.object().prop('id', Schema.number()).prop('name', Schema.string())
        )
        .prop('is_active', Schema.boolean())
        .prop('is_suspended', Schema.boolean())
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

export const GET_EMPLOYEES = {
  description:
    'The purpose of this schema is to define the structure and constraints for an API endpoint that gets all employees.',
  tags: ['EMPLOYEES'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  query: Schema.object()
    .prop('offset', Schema.number().minimum(0).required())
    .prop('limit', Schema.number().minimum(1).required())
    .prop('search', Schema.string().maxLength(255))
    .prop('sort', Schema.string())
    .prop(
      'filter',
      Schema.object()
        .prop('departments', Schema.array().items(Schema.number()).examples([1, 2, 3]))
        .prop('designations', Schema.array().items(Schema.number()).examples([1, 2, 3]))
        .prop('roles', Schema.array().items(Schema.number()).examples([1, 2, 3]))
    )
    .valueOf() as JSONSchema,
  response: makeResponseSchema(getEmployeesResponses),
};
