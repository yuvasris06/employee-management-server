import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const GET_NOTES = {
  description: 'Get all notes for a project',
  tags: ['PROJECT_NOTES'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop(
        'data',
        Schema.array().items(
          Schema.object()
            .prop('id', Schema.string().format('uuid'))
            .prop('project_id', Schema.string().format('uuid'))
            .prop('title', Schema.string())
            .prop('description', Schema.anyOf([Schema.string(), Schema.null()]))
            .prop('date', Schema.anyOf([Schema.string(), Schema.null()]))
            .prop('created_at', Schema.anyOf([Schema.string(), Schema.null()]))
            .prop('created_by', Schema.anyOf([Schema.string().format('uuid'), Schema.null()]))
            .prop('created_by_name', Schema.anyOf([Schema.string(), Schema.null()]))
            .additionalProperties(true)
        )
      )
      .prop('meta', Schema.object().prop('message', Schema.string()).additionalProperties(true))
      .additionalProperties(true)
  ),
};
