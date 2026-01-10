import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getEmployeeBasicInfoResponses: JSONSchema = Schema.object()
  .prop(
    'employees',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.string().description('Employee ID'))
        .prop('name', Schema.anyOf([Schema.string(), Schema.null()]).description('Employee name'))
        .prop(
          'profile_pic',
          Schema.anyOf([Schema.string(), Schema.null()]).description('Profile picture URL')
        )
        .prop(
          'employee_code',
          Schema.anyOf([Schema.string(), Schema.null()]).description('Employee code')
        )
        .prop('email', Schema.anyOf([Schema.string(), Schema.null()]).description('Employee email'))
    )
  )
  .valueOf() as JSONSchema;

export const GET_EMPLOYEE_BASIC_INFO = {
  description: 'Get employee basic information (name, profile pic) by workspace',
  tags: ['Employees'],
  summary: 'Get employee basic info',
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  response: makeResponseSchema(getEmployeeBasicInfoResponses),
};
