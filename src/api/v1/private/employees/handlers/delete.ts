import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { deleteEmployeeById } from '@interactors';
import { postRequestInfo } from '@mappers';

export async function DELETE_EMPLOYEE(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPERS
    // -----------------------------
    const { id } = request.params as { id: string };
    const { workspaceId, decodedToken } = postRequestInfo(request);

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await deleteEmployeeById(id, {
      workspaceId,
      deleted_by: decodedToken?.userId,
    });
    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType.OK, { data: result });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: error?.message || 'Employee deletion failed' },
    });
  }
}
