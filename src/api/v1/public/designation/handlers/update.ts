import { FastifyReply, FastifyRequest } from 'fastify';
import { updateDesignation } from '@interactors';
import { ERROR_MESSAGES, Logger, handleResponse, responseType } from '@helpers';
import { postRequestInfo } from '@mappers';


/**
 * Handles the request to update an existing designation.
 *
 * @param {FastifyRequest} request - The incoming request object, containing the designation ID, name, and description in the body.
 * @param {FastifyReply} reply - The reply object used to send the response back to the client.
 *
 * @returns {Promise<void>} - Sends a response back to the client with the updated designation data or an error message in case of failure.
 *
 * @throws {Error} If the designation ID is missing, or if there is an error updating the designation. The error will have a statusCode property set to 400 or 500, respectively.
 */

export async function UPDATE(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
   const { id, name, description } = postRequestInfo(request);
    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await updateDesignation(id, { name, description });
    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType.OK, {
      data: result,
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);

    if (error.message.includes('not found')) {
      return handleResponse(request, reply, responseType.NOT_FOUND, {
        error: { message: ERROR_MESSAGES.DESIGNATION_NOT_FOUND },
      });
    }

    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: error.message },
    });
  }
}
