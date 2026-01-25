import { FastifyReply, FastifyRequest } from 'fastify';
import { constants } from '@config';

interface Options {
  data?: any;
  headers?: string;
  customMessage?: string;
  error?: any;
}

export enum responseType {
  OK = 'OK',
  CREATED = 'CREATED',
  ACCEPTED = 'ACCEPTED',
  NO_CONTENT = 'NO_CONTENT',
  BAD_REQUEST = 'BAD_REQUEST',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_ACCEPTABLE = 'NOT_ACCEPTABLE',
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  NOT_IMPLEMENTED = 'NOT_IMPLEMENTED',
  BAD_GATEWAY = 'BAD_GATEWAY',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  GATEWAY_TIMEOUT = 'GATEWAY_TIMEOUT',
  NOT_FOUND = 'NOT_FOUND',
  CONFLICT = 'CONFLICT',
  PRECONDITION_FAILED = 'PRECONDITION_FAILED',
  UNPROCESSABLE_ENTITY = 'UNPROCESSABLE_ENTITY',
  TOO_MANY_REQUESTS = 'TOO_MANY_REQUESTS',
}

const httpStatusCodes: Record<string, { code: number; description: string; message?: string }> = {
  OK: {
    code: 200,
    description: 'The request has succeeded.',
    message: constants.HTTP_MESSAGES.SUCCESS.FETCHED,
  },
  CREATED: {
    code: 201,
    description: 'The request has been fulfilled, resulting in the creation of a new resource.',
    message: constants.HTTP_MESSAGES.SUCCESS.CREATED,
  },
  ACCEPTED: {
    code: 202,
    description:
      'The request has been accepted for processing, but the processing has not been completed.',
  },
  NO_CONTENT: {
    code: 204,
    description:
      'The server has successfully fulfilled the request and there is no additional content to send in the response payload body.',
  },
  BAD_REQUEST: {
    code: 400,
    description: 'The server cannot process the request due to a client error.',
  },
  UNAUTHORIZED: {
    code: 401,
    description: 'The client must authenticate itself to get the requested response.',
  },
  FORBIDDEN: {
    code: 403,
    description: 'The client does not have permission to access the requested resource.',
  },
  NOT_FOUND: {
    code: 404,
    description: 'The requested resource could not be found.',
  },
  NOT_ACCEPTABLE: {
    code: 406,
    description: 'The server is unable to produce a response',
  },
  CONFLICT: {
    code: 409,
    description:
      'The server is unable to process the request due to a conflict in the current state of the resource.',
  },
  INTERNAL_SERVER_ERROR: {
    code: 500,
    description: "The server has encountered a situation it doesn't know how to handle.",
  },
  NOT_IMPLEMENTED: {
    code: 501,
    description: 'The server does not support the functionality required to fulfill the request.',
  },
  BAD_GATEWAY: {
    code: 502,
    description:
      'The server, while acting as a gateway or proxy, received an invalid response from the upstream server it accessed in attempting to fulfill the request.',
  },
  SERVICE_UNAVAILABLE: {
    code: 503,
    description:
      'The server is not ready to handle the request. Common causes of this error include when the server is down for maintenance or is overloaded.',
  },
};

/**
 * Sends a response based on the provided response type and options.
 *
 * @param {FastifyRequest} request - The Fastify request object.
 * @param {FastifyReply} reply - The Fastify reply object to send the response.
 * @param {responseType} responseType - The type of response to be sent, determining the HTTP status code.
 * @param {Options} options - Additional options to customize the response.
 * @param {any} options.data - The data to be sent in the response body.
 * @param {string | undefined} options.headers - The content type header for the response.
 * @param {string | undefined} options.customMessage - A custom message to include in the response.
 * @param {any} options.error - Error details to include if the response is an error type.
 *
 * @throws Will throw an error if the response type is invalid.
 *
 * The function sends an HTTP response based on the provided response type,
 * setting the appropriate status code and headers. It supports both error
 * and success responses, and handles file download responses when necessary.
 */
function handleResponse(
  request: FastifyRequest,
  reply: FastifyReply,
  responseType: responseType,
  options: Options
) {
  const statusInfo = httpStatusCodes[responseType];
  if (!statusInfo) {
    throw new Error(`Invalid response type: ${responseType}`);
  }

  const { headers = 'application/json', data = {}, error = {}, customMessage } = options;

  const isErrorResponse = statusInfo.code >= 400;

  reply.code(statusInfo.code).header('Content-Type', headers);
  if (isErrorResponse) {
    return reply.send({
      isError: true,
      message: customMessage || error.message || statusInfo.description,
      origin: request.url,
      timestamp: new Date(),
    });
  } else {
    if (data?.buffer) {
      return reply
        .header('Content-Disposition', `attachment; filename=${data?.fileName}`)
        .type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
        .send(data?.buffer);
    }

    // Construct response object explicitly to ensure data is included
    // Don't spread data if it contains an array - preserve the structure
    const responseBody: any = {
      meta: {
        message: customMessage ?? httpStatusCodes[responseType]['message'],
      },
    };

    // If data has a 'data' property, handle it specially
    if (data && typeof data === 'object' && 'data' in data) {
      // If data.data is an object with a 'data' property (nested), extract it
      if (
        typeof data.data === 'object' &&
        data.data !== null &&
        'data' in data.data &&
        Array.isArray(data.data.data)
      ) {
        // Handle nested structure like { data: { data: [...] } }
        responseBody.data = data.data.data;
      } else {
        // Handle simple structure like { data: [...] } or { data: null } or { data: undefined }
        // Always set data property, even if it's null/undefined/empty array
        responseBody.data = data.data !== undefined ? data.data : [];
      }
      // Copy other properties from data (excluding 'data' itself)
      Object.keys(data).forEach(key => {
        if (key !== 'data' && key !== 'buffer' && key !== 'fileName') {
          responseBody[key] = data[key];
        }
      });
    } else if (Array.isArray(data)) {
      // If data is directly an array, wrap it in data property
      responseBody.data = data;
    } else {
      // Spread other properties from data
      Object.assign(responseBody, data);
    }

    return reply.send(responseBody);
  }
}

export { handleResponse };
