import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { deleteOrgUnit } from '@interactors';
import { AuthenticatedRequest } from '@types';

export async function DELETE_ORG_UNIT(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    // -----------------------------
    //  MAPPERS
    // -----------------------------
    const { id } = request.params;
    const decodedToken = (request as AuthenticatedRequest).decodedToken;
    const workspaceId = decodedToken?.workspaceId;

    if (!workspaceId) {
      return handleResponse(request, reply, responseType?.BAD_REQUEST, {
        error: {
          message: 'Workspace ID is required',
        },
      });
    }

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await deleteOrgUnit({
      id,
      workspaceId,
      deletedBy: decodedToken?.userId || '',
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
        message: error?.message || 'Org unit deletion failed',
      },
    });
  }
}
