import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { deleteAnnouncementById } from '@interactors';
import { postRequestInfo } from '@mappers';

export async function DELETE_ANNOUNCEMENT(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    // -----------------------------
    //  MAPPERS
    // -----------------------------
    const { id } = request.params as { id: string };
    const { workspaceId, decodedToken } = postRequestInfo(request);

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await deleteAnnouncementById(id, {
      workspaceId,
      deleted_by: decodedToken?.userId,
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
    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: error?.message || 'Announcement deletion failed' },
    });
  }
}

