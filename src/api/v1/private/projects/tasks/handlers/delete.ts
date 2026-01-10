import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { deleteTaskById } from '@interactors';
import { queryRequestInfo } from '@mappers';

export async function DELETE_TASK(
  request: FastifyRequest<{ Params: { projectId: string; taskId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { decodedToken } = queryRequestInfo(request);
    const { projectId, taskId } = request.params;

    if (!decodedToken?.userId) {
      return handleResponse(request, reply, responseType.UNAUTHORIZED, {
        error: { message: 'User not authenticated' },
      });
    }

    const result = await deleteTaskById(taskId, {
      projectId,
      deleted_by: decodedToken.userId,
    });

    return handleResponse(request, reply, responseType?.OK, {
      data: result,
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
        message: error?.message || 'Task deletion failed',
      },
    });
  }
}
