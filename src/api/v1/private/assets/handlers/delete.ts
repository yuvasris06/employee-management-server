import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { deleteAssetById } from '@interactors';
import { paramsRequestInfo } from '@mappers';

export async function DELETE_ASSET(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPERS
    // -----------------------------
    const { id, workspaceId, decodedToken } = paramsRequestInfo(request);

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await deleteAssetById(id, {
      workspaceId,
      deleted_by: decodedToken?.userId,
    });
    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType.OK, { data: result });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: error?.message || 'Asset deletion failed' },
    });
  }
}

