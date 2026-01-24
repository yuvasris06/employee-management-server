import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { removeWorkspaceDesignation } from '@interactors';
import { AuthenticatedRequest } from '@types';
import { postRequestInfo } from '@mappers';

export async function DELETE(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { id: workspaceDesignationId } = request.params;
    const { workspaceId, decodedToken } = postRequestInfo(request as AuthenticatedRequest);

    if (!decodedToken?.userId || !workspaceId) {
      return handleResponse(request, reply, responseType.UNAUTHORIZED, {
        error: { message: 'User not authenticated' },
      });
    }

    if (!workspaceDesignationId) {
      return handleResponse(request, reply, responseType.BAD_REQUEST, {
        error: { message: 'Designation ID is required' },
      });
    }

    await removeWorkspaceDesignation({
      workspaceDesignationId,
      userId: decodedToken.userId,
    });

    return handleResponse(request, reply, responseType.OK, {
      data: { id: workspaceDesignationId },
      customMessage: 'Designation removed successfully',
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);

    if (error.message.includes('not found')) {
      return handleResponse(request, reply, responseType.NOT_FOUND, {
        error: { message: error.message },
      });
    }

    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: error.message || 'Failed to delete designation' },
    });
  }
}
