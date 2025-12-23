import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { getAnnouncementById } from '@interactors';
import { paramsRequestInfo } from '@mappers';

export async function VIEW_ANNOUNCEMENT(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    // -----------------------------
    //  MAPPERS
    // -----------------------------
    const { id, workspaceId } = paramsRequestInfo(request);

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await getAnnouncementById({ id, workspaceId });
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
      error: { message: error.message || 'Failed to fetch announcement details' },
    });
  }
}

