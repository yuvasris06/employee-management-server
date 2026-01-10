import { makeResponseSchema } from '@helpers';
import Schema, { JSONSchema } from 'fluent-json-schema';

const getMasterCurrencyResponses: JSONSchema = Schema.object()
  .prop(
    'masterCurrencies',
    Schema.array().items(
      Schema.object()
        .prop('id', Schema.number())
        .prop('name', Schema.string().description('Currency name'))
        .prop('description', Schema.string().description('Description of the currency'))
        .prop('is_active', Schema.boolean().description('Indicates if currency is active'))
    )
  )
  .prop('meta', Schema.object().prop('message', Schema.string()))
  .valueOf() as JSONSchema;

export const GET_MASTER_CURRENCY = {
  description:
    'This schema defines the structure for the GET Master Currency API, which retrieves a list of all currency records.',
  tags: ['MASTER_CURRENCY'],
  headers: Schema.ref('commonHeaders').valueOf() as JSONSchema,
  response: makeResponseSchema(getMasterCurrencyResponses),
};
