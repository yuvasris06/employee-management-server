import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

// BODY SCHEMA
// ============================================================
// Reset Password Body Schema
const resetPasswordHeaders = Schema.object()
  .prop('authorization', Schema.string().pattern('^Bearer .+').required())
  .valueOf() as JSONSchema;

  const resetPasswordBody = Schema.object()
  .prop('newPassword', Schema.string().required())
  .valueOf() as JSONSchema;

// RESPONSE SCHEMA
// ====================================================================
// Response Schema of Reset Password
const resetPasswordResponse: JSONSchema = Schema.object()
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

// =========================================================
// RESET PASSWORD
export const RESET_PASSWORD = {
   description: 'Reset user password using token from Authorization header',
  tags: ['AUTH'],
  headers: resetPasswordHeaders,
  body: resetPasswordBody,
  response: makeResponseSchema(resetPasswordResponse),
};
