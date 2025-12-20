import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const VIEW_ASSET = {
  description:
    'Get complete details of an asset by ID including employee details, images, asset details, and allocation history',
  tags: ['ASSETS'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('id', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,

  response: makeResponseSchema(
    Schema.object()
      // Employee Basic Details
      .prop(
        'employeeBasicDetails',
        Schema.object()
          .prop('employeeId', Schema.string())
          .prop('employeeCode', Schema.string())
          .prop('name', Schema.string())
          .prop('department', Schema.string())
          .prop('email', Schema.string())
          .prop('joiningDate', Schema.string())
          .prop('profilePic', Schema.anyOf([Schema.string(), Schema.null()]))
      )
      // Asset Images
      .prop(
        'images',
        Schema.array().items(
          Schema.object()
            .prop('id', Schema.string().format('uuid'))
            .prop('documentUrl', Schema.string())
            .prop('metaData', Schema.object().additionalProperties(true))
        )
      )
      // Asset Details
      .prop('id', Schema.string().format('uuid'))
      .prop('assetTag', Schema.string())
      .prop('name', Schema.string())
      .prop('modelName', Schema.string())
      .prop('category', Schema.string())
      .prop('assetType', Schema.string())
      .prop('amount', Schema.number())
      .prop('identificationName', Schema.string())
      .prop('identificationType', Schema.string())
      .prop('assignedTo', Schema.string())
      .prop(
        'assignedToName',
        Schema.string().description('Name of the employee assigned to this asset')
      )
      .prop('maintainedBy', Schema.string())
      .prop(
        'maintainedByName',
        Schema.string().description('Name of the employee maintaining this asset')
      )
      .prop('assignedBy', Schema.string())
      .prop(
        'assignedByName',
        Schema.string().description('Name of the user who assigned this asset')
      )
      .prop('assignedFrom', Schema.string())
      .prop('remarks', Schema.string())
      .prop('status', Schema.string())
      // Allocation History
      .prop(
        'allocationHistory',
        Schema.array().items(
          Schema.object()
            .prop('id', Schema.string().format('uuid'))
            .prop('employee', Schema.string())
            .prop('department', Schema.string())
            .prop('assignedOn', Schema.string())
            .prop('returnedOn', Schema.anyOf([Schema.string(), Schema.null()]))
            .prop('status', Schema.string())
            .prop('condition', Schema.anyOf([Schema.string(), Schema.null()]))
            .prop('note', Schema.anyOf([Schema.string(), Schema.null()]))
        )
      )
      .prop('meta', Schema.object().prop('message', Schema.string()))
  ),
};
