import { makeResponseSchema } from "@helpers";
import Schema, { JSONSchema } from "fluent-json-schema";


export const UPDATE = {
  description: 'Update an existing department',
  tags: ['DEPARTMENTS'],
  params: Schema.object()
    .prop('id', Schema.integer().required())
    .valueOf() as JSONSchema,
  body: Schema.object()
    .prop('name', Schema.string().minLength(2).maxLength(100).required())
    .prop('description', Schema.string().maxLength(255).required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('id', Schema.integer())
      .prop('name', Schema.string())
      .prop('description', Schema.string())
  ),
};


