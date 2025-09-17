import { makeResponseSchema } from "@helpers";
import Schema, { JSONSchema } from "fluent-json-schema";


export const DELETE = {
  description: 'Soft delete an existing designation',
  tags: ['DESIGNATIONS'],
  params: Schema.object()
    .prop('id', Schema.integer().required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('message', Schema.string())
  ),
};


export default { DELETE };