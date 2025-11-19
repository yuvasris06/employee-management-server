import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const VIEW_EMPLOYEE = {
  description: 'Get complete details of an employee by ID',
  tags: ['EMPLOYEES'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('id', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,

  response: makeResponseSchema(
    Schema.object()
      .prop('id', Schema.string().format('uuid'))
      .prop('employeeCode', Schema.string())
      .prop('name', Schema.string())
      .prop('mobileNumber', Schema.string())
      .prop('emergencyNumber', Schema.string())
      .prop('nationality', Schema.string())
      .prop('bloodGroup', Schema.string())
      .prop('maritalStatus', Schema.string())
      .prop('religion', Schema.string())
      .prop('dateOfBirth', Schema.string())
      .prop('profilePic', Schema.string())
      .prop('gender', Schema.object().prop('id', Schema.number()).prop('name', Schema.string()))
      .prop(
        'workInfo',
        Schema.object()
          .prop('id', Schema.string().format('uuid'))
          .prop('joining_date', Schema.string())
          .prop('work_type', Schema.string())
          .prop('workLocation', Schema.string())
          .prop('workEmail', Schema.string())
          .prop('is_active', Schema.boolean())
          .prop('role', Schema.object().prop('id', Schema.number()).prop('name', Schema.string()))
          .prop(
            'department',
            Schema.object().prop('id', Schema.number()).prop('name', Schema.string())
          )
          .prop(
            'designation',
            Schema.object().prop('id', Schema.number()).prop('name', Schema.string())
          )
          .prop(
            'shift',
            Schema.object().prop('id', Schema.string().format('uuid')).prop('name', Schema.string())
          )
      )
      .prop(
        'salaryInfo',
        Schema.object()
          .prop('id', Schema.string().format('uuid'))
          .prop('basic_salary', Schema.number())
          .prop('payment_cycle', Schema.string())
          .prop('probation_period', Schema.string())
          .prop('hra', Schema.number())
      )
      .prop(
        'allowances',
        Schema.array().items(
          Schema.object()
            .prop('id', Schema.string().format('uuid'))
            .prop('allowance_name', Schema.string())
            .prop('allowance_amount', Schema.number())
            .prop('allowance_description', Schema.string())
        )
      )
      .prop(
        'bankDetails',
        Schema.object()
          .prop('id', Schema.string().format('uuid'))
          .prop('bank_name', Schema.string())
          .prop('branch_name', Schema.string())
          .prop('account_no', Schema.string())
          .prop('ifsc_code', Schema.string())
      )
      .prop(
        'documents',
        Schema.array().items(
          Schema.object()
            .prop('id', Schema.string().format('uuid'))
            .prop(
              'meta_data',
              Schema.object().prop('type', Schema.string()).prop('issuedBy', Schema.string())
            )
            .prop('document_url', Schema.string())
        )
      )
      .prop(
        'addressInfo',
        Schema.object()
          .prop('id', Schema.string().format('uuid'))
          .prop('permanent_address', Schema.string())
          .prop('current_address', Schema.string())
          .prop('pincode', Schema.number())
      )
      .prop('meta', Schema.object().prop('message', Schema.string()))
  ),
};
