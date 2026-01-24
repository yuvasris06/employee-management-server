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
    const body = request.body as { workspaceId?: string; deleted_by?: string } | undefined;
    const { workspaceId: headerWorkspaceId, decodedToken } = postRequestInfo(request);
    
    // Use body workspaceId if provided, otherwise use header
    const workspaceId = body?.workspaceId || headerWorkspaceId;
    const deletedBy = body?.deleted_by || decodedToken?.userId || '';

    if (!workspaceId) {
      return handleResponse(request, reply, responseType.BAD_REQUEST, {
        error: { message: 'Workspace ID is required' },
      });
    }

    if (!deletedBy) {
      return handleResponse(request, reply, responseType.BAD_REQUEST, {
        error: { message: 'Deleted by user ID is required' },
      });
    }

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await deleteEmployeeById(id, {
      workspaceId,
      deleted_by: deletedBy,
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
