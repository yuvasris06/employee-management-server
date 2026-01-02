import Schema, { JSONSchema } from 'fluent-json-schema';
import { makeResponseSchema } from '@helpers';

export const CREATE_NOTE = {
  description: 'Create a new note for a project',
  tags: ['PROJECT_NOTES'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  body: Schema.object()
    .prop('title', Schema.string().required())
    .prop('description', Schema.string())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('noteId', Schema.string().format('uuid'))
      .prop('projectId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
  ),
};

export const GET_NOTES = {
  description: 'Get all notes for a project',
  tags: ['PROJECT_NOTES'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.string().format('uuid'))
        .prop('project_id', Schema.string().format('uuid'))
        .prop('title', Schema.string())
        .prop('description', Schema.string())
        .prop('date', Schema.string())
        .prop('created_by', Schema.string().format('uuid'))
        .prop('created_by_name', Schema.string())
    )
  ),
};

export const GET_NOTE = {
  description: 'Get a note by ID',
  tags: ['PROJECT_NOTES'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .prop('noteId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('id', Schema.string().format('uuid'))
      .prop('project_id', Schema.string().format('uuid'))
      .prop('title', Schema.string())
      .prop('description', Schema.string())
      .prop('created_at', Schema.string())
      .prop('created_by', Schema.string().format('uuid'))
  ),
};

export const UPDATE_NOTE = {
  description: 'Update a note',
  tags: ['PROJECT_NOTES'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .prop('noteId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  body: Schema.object()
    .prop('title', Schema.string())
    .prop('description', Schema.string())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('noteId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
  ),
};

export const DELETE_NOTE = {
  description: 'Delete a note',
  tags: ['PROJECT_NOTES'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  params: Schema.object()
    .prop('projectId', Schema.string().format('uuid').required())
    .prop('noteId', Schema.string().format('uuid').required())
    .valueOf() as JSONSchema,
  response: makeResponseSchema(
    Schema.object()
      .prop('noteId', Schema.string().format('uuid'))
      .prop('message', Schema.string())
  ),
};

