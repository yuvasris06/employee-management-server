import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { createTask } from '@interactors';
import { postRequestInfo } from '@mappers';

export async function CREATE_TASK(
  request: FastifyRequest<{ Params: { projectId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId, decodedToken, ...rest } = postRequestInfo(request);
    const { projectId } = request.params;

    if (!decodedToken?.userId) {
      return handleResponse(request, reply, responseType.UNAUTHORIZED, {
        error: { message: 'User not authenticated' },
      });
    }

    const result = await createTask({
      ...rest,
      projectId,
      createdBy: decodedToken.userId,
      workspaceId,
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
        message: error?.message || 'Task creation failed',
      },
    });
  }
}
