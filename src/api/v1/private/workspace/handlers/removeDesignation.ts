import { FastifyReply } from 'fastify';
import { removeWorkspaceDesignation } from '@interactors';
import { Logger, handleResponse, responseType } from '@helpers';
import { AuthenticatedRequest } from '@types';
import { postRequestInfo } from '@mappers';

/**
 * Handles the request to remove a designation from workspace.
 * This soft-deletes the link between workspace and designation.
 */
export async function REMOVE_DESIGNATION(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId, decodedToken } = postRequestInfo(request);

    if (!decodedToken?.userId || !workspaceId) {
      return handleResponse(request, reply, responseType.UNAUTHORIZED, {
        error: { message: 'User not authenticated' },
      });
    }

    const { id: workspaceDesignationId } = (request.params as { id: string });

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
      data: { message: 'Designation removed from workspace successfully' },
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);

    if (error.message.includes('not found')) {
      return handleResponse(request, reply, responseType.NOT_FOUND, {
        error: { message: error.message },
      });
    }

    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: error.message || 'Failed to remove designation from workspace' },
    });
  }
}
