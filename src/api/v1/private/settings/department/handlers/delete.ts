import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { queryRequestInfo } from '@mappers';
import { workspace_department } from '@models';
import { AuthenticatedRequest } from '@types';

export async function DELETE(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { id } = request.params;
    const decodedToken = (request as AuthenticatedRequest).decodedToken;
    const { workspaceId } = queryRequestInfo(request);

    if (!workspaceId || !decodedToken?.userId) {
      return handleResponse(request, reply, responseType.UNAUTHORIZED, {
        error: { message: 'Workspace ID and user ID are required' },
      });
    }

    // Soft delete the workspace_department record
    const result = await workspace_department.update(
      {
        is_deleted: true,
        deleted_by: decodedToken.userId,
        deleted_at: new Date(),
      },
      {
        where: {
          id: id,
          workspace_id: workspaceId,
          is_deleted: false,
        },
      }
    );

    if (result[0] === 0) {
      return handleResponse(request, reply, responseType.NOT_FOUND, {
        error: { message: 'Department not found or already deleted' },
      });
    }

    return handleResponse(request, reply, responseType.OK, {
      data: { id },
      customMessage: 'Department removed successfully',
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: error.message || 'Failed to delete department' },
    });
  }
}
