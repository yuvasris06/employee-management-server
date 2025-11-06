import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const CREATE_EMPLOYEE = {
  description: 'Create a new employee with all related information (transactional)',
  tags: ['EMPLOYEES'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  body: Schema.object()
    // Personal Info
    .prop(
      'personal',
      Schema.object()
        .prop('name', Schema.string().required())
        .prop('email', Schema.string().format('email').required())
        .prop('mobileNumber', Schema.string().required())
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
        .prop('departmentId', Schema.number().required())
        .prop('designationId', Schema.number().required())
        .prop('shiftId', Schema.string().format('uuid').required())
        .prop('joiningDate', Schema.string().format('date').required())
        .prop('roleId', Schema.number().required())
        .prop('workType', Schema.string().required())
        .prop('workLocation', Schema.string().required())
    )
    // Address Info
    .prop(
      'address',
      Schema.object()
        .prop('permanentAddress', Schema.string().required())
        .prop('currentAddress', Schema.string().required())
        .prop('pinCode', Schema.number().required())
    )

    // Salary Details
    .prop(
      'salary',
      Schema.object()
        .prop('paymentCycle', Schema.string().required())
        .prop('probationPeriod', Schema.string().required())
        .prop('hra', Schema.number().required())
        .prop('baseSalary', Schema.number().required())
        .prop('bankName', Schema.string().required())
        .prop('branchName', Schema.string().required())
        .prop('accountNumber', Schema.string().required())
        .prop('ifscCode', Schema.string().required())
    )
    .prop(
      'allowances',
      Schema.array().items(
        Schema.object()
          .prop('allowanceName', Schema.string().required())
          .prop('allowanceAmount', Schema.number().required())
          .prop('allowanceDescription', Schema.string())
      )
    )

    // Documents
    .prop(
      'documents',
      Schema.array().items(
        Schema.object()
          .prop('metaData', Schema.object().required())
          .prop('documentUrl', Schema.string().format('uri').required())
      )
    )
    // Password Setup
    .prop('password', Schema.string().minLength(8).required())
    .valueOf() as JSONSchema,

  response: makeResponseSchema(
    Schema.object()
      .prop('employeeId', Schema.string().format('uuid'))
      .prop('email', Schema.string())
      .prop('workspaceId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
  ),
};
