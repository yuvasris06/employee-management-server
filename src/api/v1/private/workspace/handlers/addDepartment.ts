import { FastifyReply } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { postRequestInfo } from '@mappers';
import { addWorkspaceDepartment, createMasterDepartment } from '@interactors';
import { AuthenticatedRequest } from '@types';

export async function ADD_DEPARTMENT(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId, decodedToken } = postRequestInfo(request);
    const body = request.body as { departmentId?: number; name?: string; description?: string };

    if (!decodedToken?.userId || !workspaceId) {
      return handleResponse(request, reply, responseType.UNAUTHORIZED, {
        error: { message: 'User not authenticated' },
      });
    }

    // If name is provided, create new department in master ONLY (not in workspace)
    if (body.name) {
      if (!body.name.trim()) {
        return handleResponse(request, reply, responseType.BAD_REQUEST, {
          error: { message: 'Department name is required' },
        });
      }

      // Create in master_departments table only
      const result = await createMasterDepartment({
        name: body.name,
        description: body.description,
      });

      return handleResponse(request, reply, responseType.CREATED, {
        data: result,
      });
    }

    // If departmentId is provided, add existing department to workspace
    if (body.departmentId !== undefined && body.departmentId !== null) {
      const result = await addWorkspaceDepartment({
        workspaceId,
        departmentId: body.departmentId,
        userId: decodedToken.userId,
      });

      return handleResponse(request, reply, responseType.CREATED, {
        data: result,
      });
    }

    // Neither name nor departmentId provided
    return handleResponse(request, reply, responseType.BAD_REQUEST, {
      error: { message: 'Either departmentId (for existing) or name (for new) is required' },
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
      error: { message: error.message || 'Failed to add department' },
    });
  }
}
