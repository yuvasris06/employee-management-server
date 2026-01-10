import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { getTasks } from '@interactors';
import { queryRequestInfo } from '@mappers';

export async function GET_TASKS(
  request: FastifyRequest<{ Params: { projectId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId } = queryRequestInfo(request);
    const { projectId } = request.params;

    // Validate required parameters
    if (!projectId) {
      return handleResponse(request, reply, responseType?.BAD_REQUEST, {
        error: {
          message: 'Project ID is required',
        },
      });
    }

    if (!workspaceId || workspaceId.trim() === '') {
      return handleResponse(request, reply, responseType?.BAD_REQUEST, {
        error: {
          message: 'Workspace ID is required in x-workspace-id header',
        },
      });
    }

    const tasks = await getTasks({
      projectId,
      workspaceId,
    });

    console.log('[GET_TASKS] Tasks fetched:', tasks?.length || 0, 'tasks');
    console.log('[GET_TASKS] Tasks type:', typeof tasks, 'isArray:', Array.isArray(tasks));
    console.log('[GET_TASKS] Tasks data:', JSON.stringify(tasks, null, 2));

    // Ensure we always return an array
    const tasksArray = Array.isArray(tasks) ? tasks : [];

    // Match the pattern used in notes handler for consistency
    return handleResponse(request, reply, responseType?.OK, {
      data: { data: tasksArray },
    });
  } catch (error: any) {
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

    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Failed to fetch tasks',
      },
    });
  }
}
