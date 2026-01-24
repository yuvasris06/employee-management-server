import { FastifyReply } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { postRequestInfo } from '@mappers';
import { addWorkspaceDesignation, createMasterDesignation } from '@interactors';
import { AuthenticatedRequest } from '@types';

export async function CREATE(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId, decodedToken } = postRequestInfo(request);
    const body = request.body as { designationId?: number; name?: string; description?: string };

    if (!decodedToken?.userId || !workspaceId) {
      return handleResponse(request, reply, responseType.UNAUTHORIZED, {
        error: { message: 'User not authenticated' },
      });
    }

    // If name is provided, create new designation and add to workspace
    if (body.name) {
      if (!body.name.trim()) {
        return handleResponse(request, reply, responseType.BAD_REQUEST, {
          error: { message: 'Designation name is required' },
        });
      }

      // Create in master_designations first
      const masterDesig = await createMasterDesignation({
        name: body.name,
        description: body.description,
      });

      // Then add to workspace
      const result = await addWorkspaceDesignation({
        workspaceId,
        designationId: masterDesig.id,
        userId: decodedToken.userId,
      });

      return handleResponse(request, reply, responseType.CREATED, {
        data: result,
        customMessage: 'Designation created and added successfully',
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
        customMessage: 'Designation added successfully',
      });
    }

    return handleResponse(request, reply, responseType.BAD_REQUEST, {
      error: { message: 'Either designationId (for existing) or name (for new) is required' },
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);

    if (error.message.includes('already added') || error.message.includes('already exists')) {
      return handleResponse(request, reply, responseType.BAD_REQUEST, {
        error: { message: error.message },
      });
    }

    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: error.message || 'Failed to create designation' },
    });
  }
}
