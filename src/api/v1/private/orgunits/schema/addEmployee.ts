import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const addEmployeeResponse: JSONSchema = Schema.object()
  .prop('orgUnitEmployeeId', Schema.string().format('uuid'))
  .prop('message', Schema.string())
  .valueOf() as JSONSchema;

export const ADD_EMPLOYEE_TO_ORG_UNIT = {
  description: 'Add an employee to an organizational unit',
  tags: ['ORG_UNITS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  body: Schema.object()
    .prop('orgUnitId', Schema.string().format('uuid').required())
    .prop('employeeId', Schema.string().format('uuid').required())
    .prop(
      'managerId',
      Schema.string()
        .format('uuid')
        .description('ID of the manager (for employee_reporting relationship)')
    )
    .prop('isPrimary', Schema.boolean())
    .prop('effectiveFrom', Schema.string().format('date'))
    .prop('effectiveTo', Schema.string().format('date'))
    .valueOf() as JSONSchema,
  response: makeResponseSchema(addEmployeeResponse),
};
