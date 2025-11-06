import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const EDIT_EMPLOYEE = {
  description: 'Edit an employee by ID',
  tags: ['EMPLOYEES'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('id', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  body: Schema.object()
    // Personal Info
    .prop(
      'personal',
      Schema.object()
        .prop('name', Schema.string())
        .prop('email', Schema.string().format('email'))
        .prop('mobileNumber', Schema.string())
        .prop('address', Schema.string())
        .prop('dob', Schema.string().format('date'))
        .prop('nationality', Schema.string())
        .prop('bloodGroup', Schema.string())
        .prop('maritalStatus', Schema.string())
        .prop('gender', Schema.number())
        .prop('emergencyNumber', Schema.string())
        .prop('employeeCode', Schema.string())
        .prop('profilePic', Schema.string().format('uri'))
        .prop('religion', Schema.string())
    )

    // Work Info
    .prop(
      'work',
      Schema.object()
        .prop('departmentId', Schema.number())
        .prop('designationId', Schema.number())
        .prop('shiftId', Schema.string().format('uuid'))
        .prop('joiningDate', Schema.string().format('date'))
        .prop('roleId', Schema.number())
        .prop('workType', Schema.string())
        .prop('workLocation', Schema.string())
    )

    // Address Info
    .prop(
      'address',
      Schema.object()
        .prop('permanentAddress', Schema.string())
        .prop('currentAddress', Schema.string())
        .prop('pinCode', Schema.number())
    )

    // Salary Details
    .prop(
      'salary',
      Schema.object()
        .prop('paymentCycle', Schema.string())
        .prop('probationPeriod', Schema.string())
        .prop('hra', Schema.number())
        .prop('baseSalary', Schema.number())
        .prop('bankName', Schema.string())
        .prop('branchName', Schema.string())
        .prop('accountNumber', Schema.string())
        .prop('ifscCode', Schema.string())
    )

    // Allowances
    .prop(
      'allowances',
      Schema.array().items(
        Schema.object()
          .prop('allowanceName', Schema.string())
          .prop('allowanceAmount', Schema.number())
          .prop('allowanceDescription', Schema.string())
      )
    )

    // Documents
    .prop(
      'documents',
      Schema.array().items(
        Schema.object()
          .prop('metaData', Schema.object())
          .prop('documentUrl', Schema.string().format('uri'))
      )
    )

    // Password (optional)
    .prop('password', Schema.string().minLength(8))

    .valueOf() as JSONSchema,

  // ✅ Response schema kept consistent with other routes
  response: makeResponseSchema(
    Schema.object()
      .prop('employeeId', Schema.string().format('uuid'))
      .prop('email', Schema.string())
      .prop('workspaceId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
  ),
};
