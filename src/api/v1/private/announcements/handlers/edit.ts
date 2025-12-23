import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { updateAnnouncementById } from '@interactors';
import { postRequestInfo } from '@mappers';

export async function EDIT_ANNOUNCEMENT(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    // -----------------------------
    //  MAPPERS
    // -----------------------------
    const { id } = request.params as { id: string };
    const { workspaceId, decodedToken, ...rest } = postRequestInfo(request);

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await updateAnnouncementById(id, {
      ...rest,
      updatedBy: decodedToken?.userId,
      workspaceId,
    });

    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType?.OK, {
      data: result,
    });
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

    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Announcement update failed',
      },
    });
  }
}

