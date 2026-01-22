import { FastifyReply } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { postRequestInfo } from '@mappers';
import { addWorkspaceDesignation } from '@interactors';
import { AuthenticatedRequest } from '@types';

export async function ADD_DESIGNATION(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId, decodedToken } = postRequestInfo(request);
    const body = request.body as { designationId?: number };

    if (!decodedToken?.userId || !workspaceId) {
      return handleResponse(request, reply, responseType.UNAUTHORIZED, {
        error: { message: 'User not authenticated' },
      });
    }

    // If designationId is provided, add existing designation to workspace
    if (body.designationId !== undefined && body.designationId !== null) {
      const result = await addWorkspaceDesignation({
        workspaceId,
        designationId: body.designationId,
        userId: decodedToken.userId,
      });

      return handleResponse(request, reply, responseType.CREATED, {
        data: result,
      });
    }

    // designationId is required
    return handleResponse(request, reply, responseType.BAD_REQUEST, {
      error: { message: 'designationId is required' },
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);

    // Handle specific error cases
    if (error.message.includes('already added') || error.message.includes('already exists')) {
      return handleResponse(request, reply, responseType.BAD_REQUEST, {
        error: { message: error.message },
      });
    }

    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: error.message || 'Failed to add designation' },
    });
  }
}
