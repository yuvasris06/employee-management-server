import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { deleteNoteById } from '@interactors';
import { queryRequestInfo } from '@mappers';

export async function DELETE_NOTE(
  request: FastifyRequest<{ Params: { projectId: string; noteId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { decodedToken } = queryRequestInfo(request);
    const { projectId, noteId } = request.params;

    const result = await deleteNoteById(noteId, {
      projectId,
      deleted_by: decodedToken?.userId,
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
        message: error?.message || 'Note deletion failed',
      },
    });
  }
}
