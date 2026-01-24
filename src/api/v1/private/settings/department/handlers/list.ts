import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { queryRequestInfo } from '@mappers';
import { getWorkspaceDepartments } from '@interactors';

export async function LIST(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId } = queryRequestInfo(request);
    const departments = await getWorkspaceDepartments(workspaceId);
    
    return handleResponse(request, reply, responseType.OK, {
      data: {
        departments,
      },
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: error.message || 'Failed to fetch departments' },
    });
  }
}
