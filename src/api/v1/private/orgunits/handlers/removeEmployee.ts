import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { removeEmployeeFromOrgStructure } from '@interactors';
import { postRequestInfo } from '@mappers';

export async function REMOVE_EMPLOYEE_FROM_ORG_STRUCTURE(
  request: FastifyRequest<{
    Params: { employeeId: string };
    Body?: { workspaceId?: string };
  }>,
  reply: FastifyReply
): Promise<void> {
  try {
    // -----------------------------
    //  MAPPERS
    // -----------------------------
    const { employeeId } = request.params;
    const body = request.body as { workspaceId?: string } | undefined;
    const { workspaceId: headerWorkspaceId, decodedToken } = postRequestInfo(request);
    
    // Use body workspaceId if provided, otherwise use header
    const workspaceId = body?.workspaceId || headerWorkspaceId;
    const updatedBy = decodedToken?.userId || '';

    if (!workspaceId) {
      return handleResponse(request, reply, responseType.BAD_REQUEST, {
        error: { message: 'Workspace ID is required' },
      });
    }

    if (!updatedBy) {
      return handleResponse(request, reply, responseType.BAD_REQUEST, {
        error: { message: 'User ID is required' },
      });
    }

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await removeEmployeeFromOrgStructure({
      employeeId,
      workspaceId,
      updatedBy,
    });

    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType.OK, {
      data: result,
    });
  } catch (error: any) {
    // -----------------------------
    //  ERROR HANDLING
    // -----------------------------
    Logger.error(request, error.message, error);

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        isError: true,
        message: error.message,
        code: error.code,
        origin: request.url,
        timestamp: new Date(),
      });
    }

    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Failed to remove employee from org structure',
      },
    });
  }
}
