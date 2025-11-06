import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { getEmployeeById } from '@interactors';
import { postRequestInfo } from '@mappers';

export async function VIEW_EMPLOYEE(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPERS
    // -----------------------------
    const { id } = request.params as { id: string };
    const { workspaceId } = postRequestInfo(request);

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
       const result = await getEmployeeById({ id, workspaceId });
    // -----------------------------
    //  RESPONSE
    // -----------------------------

    return handleResponse(request, reply, responseType.OK, { data: result });
  } catch (error: any) {
    // -----------------------------
    //  ERROR HANDLING
    // -----------------------------
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: error.message || 'Failed to fetch employee details' },
    });
  }
}
