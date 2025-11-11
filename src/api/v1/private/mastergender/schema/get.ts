import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';


const getMasterGenderResponses: JSONSchema = Schema.object()
  .prop(
    'masterGenders',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.number())
        .prop('name', Schema.string().description('Gender name'))
        .prop('description', Schema.string().description('Description of the gender'))
        .prop('is_active', Schema.boolean().description('Indicates if gender is active'))
    )
  )
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

export const GET_MASTER_GENDER = {
  description:
    'This schema defines the structure for the GET Master Gender API, which retrieves a list of all gender records.',
  tags: ['MASTER_GENDER'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  response: makeResponseSchema(getMasterGenderResponses),
};
