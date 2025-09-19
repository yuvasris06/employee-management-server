import { FastifyReply, FastifyRequest } from 'fastify';
import { postRequestInfo } from '@mappers';
import { createDesignation } from '@interactors';
import { ERROR_MESSAGES, Logger, handleResponse, responseType } from '@helpers';

/**
 * Handles the request to create a new designation.
 *
 * @param {FastifyRequest} request - The incoming request object, containing the designation name and description.
 * @param {FastifyReply} reply - The reply object used to send the response back to the client.
 *
 * @returns {Promise<void>} - Sends a response back to the client with the created designation data or an error message in case of failure.
 *
 * The function extracts the designation name and description from the request, calls the `createDesignation` interactor
 * to create the designation, and prepares the response using `handleResponse`. If an error occurs during the process,
 * it logs the error and sends an appropriate error response.
 */

export async function CREATE(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
    const { name, description } = postRequestInfo(request);
    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await createDesignation(name, description);
    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType?.CREATED, {
      data: result,
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    if (error.message.includes('already exists')) {
      return handleResponse(request, reply, responseType?.BAD_REQUEST, {
        error: { message: ERROR_MESSAGES.DESIGNATION_ALREADY_EXISTS },
      });
    }
    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: { message: error.message },
    });
  }
}
