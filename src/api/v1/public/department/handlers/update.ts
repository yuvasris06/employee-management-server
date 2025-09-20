import { FastifyReply, FastifyRequest } from 'fastify';
import { updateDepartment } from '@interactors';
import { ERROR_MESSAGES, Logger, handleResponse, responseType } from '@helpers';
import { postRequestInfo } from '@mappers';

/**
 * Handles the request to update an existing department.
 *
 * @param {FastifyRequest} request - The incoming request object, containing the department ID and name in the body.
 * @param {FastifyReply} reply - The reply object used to send the response back to the client.
 *
 * @returns {Promise<void>} - Sends a response back to the client with the updated department data or an error message in case of failure.
 *
 * The function extracts the department ID and name from the request, calls the `updateDepartment` interactor
 * to update the department, and prepares the response using `handleResponse`. If an error occurs during the process,
 * it logs the error and sends an appropriate error response.
/*******  eb2688c8-fb2b-4ef0-9158-af42dcaaf7ba  *******/

export async function UPDATE(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
    const { id, name, description } = postRequestInfo(request);

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await updateDepartment(id, { name, description });
    // -----------------------------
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
        error: { message: ERROR_MESSAGES.DEPARTMENT_NOT_FOUND },
      });
    }

    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: error.message },
    });
  }
}
