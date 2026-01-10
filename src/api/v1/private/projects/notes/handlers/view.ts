import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { getNoteById } from '@interactors';

export async function GET_NOTE(
  request: FastifyRequest<{ Params: { projectId: string; noteId: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    const { projectId, noteId } = request.params;

    const note = await getNoteById({
      id: noteId,
      projectId,
    });

    return handleResponse(request, reply, responseType?.OK, {
      data: note,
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
        message: error?.message || 'Failed to fetch note',
      },
    });
  }
}
