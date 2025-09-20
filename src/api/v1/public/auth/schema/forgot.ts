import Schema, { JSONSchema } from 'fluent-json-schema';

import { makeResponseSchema } from '@helpers';
// BODY SCHEMA
// ============================================================
// Forgot Password and Prevalidate Body Schema
const forgotPasswordBody = Schema.object()
  .prop('emailId', Schema.string().required())
  .valueOf() as JSONSchema;

// RESPONSE SCHEMA
// ====================================================================
// Response Schema of Forgot Password
const forgotPasswordResponse: JSONSchema = Schema.object()
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

// =========================================================
// SIGN IN
export const FORGOT_PASSWORD = {
  description:
    'The purpose of this schema is to define the structure and constraints for an API endpoint that logs in a user.',
  tags: ['AUTH'],
  body: forgotPasswordBody,
  response: makeResponseSchema(forgotPasswordResponse),
};
