import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getUsersResponses: JSONSchema = Schema.object()
  .prop(
    'page',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.string().format('uuid').description('User ID from auth.users'))
        .prop('email', Schema.string().description('User email'))
        .prop('email_id', Schema.string().description('User email (alias for compatibility)'))
        .prop(
          'name',
          Schema.string().description(
            'User name (from associated employee if available, otherwise email)'
          )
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

export const GET_USERS = {
  description:
    'The purpose of this schema is to define the structure and constraints for an API endpoint that gets all users from auth.users.',
  tags: ['USERS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  query: Schema.object()
    .prop('offset', Schema.number().minimum(0).required())
    .prop('limit', Schema.number().minimum(1).required())
    .prop('search', Schema.string().maxLength(255))
    .prop('sort', Schema.string())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(getUsersResponses),
};
