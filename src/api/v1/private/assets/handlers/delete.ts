import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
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
      error: { message: error?.message || 'Asset deletion failed' },
    });
  }
}
