import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { getProjectTeamMembers } from '@interactors';
import { queryRequestInfo } from '@mappers';

export async function GET_PROJECT_TEAM_MEMBERS(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId } = queryRequestInfo(request);
    const { projectId } = request.query as { projectId?: string };

    const result = await getProjectTeamMembers({
      workspaceId,
      projectId,
    });

    return handleResponse(request, reply, responseType.OK, {
      data: {
        projectTeamMembers: result,
      },
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Failed to fetch team members',
      },
    });
  }
}
