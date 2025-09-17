import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

// BODY SCHEMA
// ============================================================
// Reset Password Body Schema
const resetPasswordBody = Schema.object()
  .prop('token', Schema.string().required())
  .prop('newPassword', Schema.string().minLength(8).required())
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
  description:
    'The purpose of this schema is to define the structure and constraints for an API endpoint that resets a user password.',
  tags: ['AUTH'],
  body: resetPasswordBody,
  response: makeResponseSchema(resetPasswordResponse),
};
