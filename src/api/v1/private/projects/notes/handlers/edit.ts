import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { updateNoteById } from '@interactors';
import { postRequestInfo } from '@mappers';

export async function UPDATE_NOTE(
  request: FastifyRequest<{ Params: { projectId: string; noteId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId, decodedToken, ...rest } = postRequestInfo(request);
    const { projectId, noteId } = request.params;

    if (!decodedToken?.userId) {
      return handleResponse(request, reply, responseType.UNAUTHORIZED, {
        error: { message: 'User not authenticated' },
      });
    }

    const result = await updateNoteById(noteId, {
      ...rest,
      projectId,
      updatedBy: decodedToken.userId,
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
        message: error?.message || 'Note update failed',
      },
    });
  }
}
