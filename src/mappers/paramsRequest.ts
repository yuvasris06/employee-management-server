import { FastifyRequest } from 'fastify';

interface ExtendFastifyRequest extends FastifyRequest {
  headers: any;
  decodedToken?: any;
  apiKey?: any;
}

/**
 * Extracts query parameters and additional information from a FastifyRequest object.
 *
 * @param {ExtendFastifyRequest} request - The request object containing query parameters and other data.
 * @returns An object containing extracted query parameters such as offset, limit, search, additional properties,
 *          the decoded token, and the request URL.
 * @throws Throws an error if there's an issue with extracting the information.
 */
function paramsRequestInfo(request: ExtendFastifyRequest) {
  try {
    // For Get Request
    const { url } = request;
    const { id, ...rest } = request.params as {
      id: string;
      [key: string]: any;
    };

    const decodedToken: any = request.decodedToken;
    const workspaceId: string = request.headers['x-workspace-id'];

    return {
      id,
      ...rest,
      decodedToken,
      workspaceId,
      url,
    };
  } catch (error: any) {
    console.log(error);
    throw new Error(error.message);
  }
}

export { paramsRequestInfo };
