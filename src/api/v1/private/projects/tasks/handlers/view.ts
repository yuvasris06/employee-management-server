import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { getTaskById } from '@interactors';
import { queryRequestInfo } from '@mappers';

export async function GET_TASK(
  request: FastifyRequest<{ Params: { projectId: string; taskId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId } = queryRequestInfo(request);
    const { projectId, taskId } = request.params;

    const task = await getTaskById({
      id: taskId,
      projectId,
      workspaceId,
    });

    return handleResponse(request, reply, responseType?.OK, {
      data: task,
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
        message: error?.message || 'Failed to fetch task',
      },
    });
  }
}
