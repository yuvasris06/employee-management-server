import { processNestedObjects } from '@helpers';

/**
 * Extracts relevant parameters from a FastifyRequest object.
 *
 * @param {FastifyRequest} request - The FastifyRequest object containing body parameters and URL.
 * @returns An object containing extracted parameters.
 * @throws {Error} Throws an error if there's an issue extracting parameters.
 */
function postRequestInfo(request: any) {
  try {
    const body = request.body || {};

    if (body && typeof body === 'object' && Object.keys(body).length > 0) {
      processNestedObjects(body);
    }

    const decodedToken: any = request.decodedToken;

    const workspaceId: string = request.headers['x-workspace-id'];

    return {
      ...body,
      workspaceId,
      decodedToken,
    };
  } catch (error: any) {
    console.error('PostRequest mapper error:', error.message, error);
    throw new Error('Failed to extract request parameters.');
  }
}

export { postRequestInfo };
