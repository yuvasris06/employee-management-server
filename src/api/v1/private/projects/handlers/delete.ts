import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { deleteProjectById } from '@interactors';
import { postRequestInfo } from '@mappers';

export async function DELETE_PROJECT(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    // -----------------------------
    //  MAPPERS
    // -----------------------------
    const { id } = request.params as { id: string };
    const { workspaceId, decodedToken } = postRequestInfo(request);

    if (!decodedToken?.userId) {
      return handleResponse(request, reply, responseType.UNAUTHORIZED, {
        error: { message: 'User not authenticated' },
      });
    }

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await deleteProjectById(id, {
      workspaceId,
      deleted_by: decodedToken.userId,
    });
    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType.OK, { data: result });
  } catch (error: any) {
    // -----------------------------
    //  ERROR HANDLING
    // -----------------------------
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

    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: error?.message || 'Project deletion failed' },
    });
  }
}

