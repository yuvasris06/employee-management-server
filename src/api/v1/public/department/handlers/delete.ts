import { FastifyReply, FastifyRequest } from 'fastify';
import { deleteDepartment } from '@interactors';
import { ERROR_MESSAGES, Logger, handleResponse, responseType } from '@helpers';


/**
 * Handles the request to delete an existing department.
 * @param {FastifyRequest} request - The incoming request object, containing the department ID in the body.
 * @param {FastifyReply} reply - The reply object used to send the response back to the client.
 *
 * @returns {Promise<void>} - Sends a response back to the client with a custom message indicating the department has been deleted successfully.
 * @throws {Error} If the department ID is missing, or if there is an error deleting the department. The error will have a statusCode property set to 400 or 500, respectively.
 */
export async function DELETE(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
    const { id } = request.body as { id: number };
    await deleteDepartment(id);
    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType?.OK, {
      data: { message: 'Department deleted successfully' },
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);

    if (error.message.includes('not found')) {
      return handleResponse(request, reply, responseType?.NOT_FOUND, {
        error: { message: ERROR_MESSAGES.DEPARTMENT_NOT_FOUND },
      });
    }
    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: { message: error.message },
    });
  }
}
