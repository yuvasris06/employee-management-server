import { FastifyReply, FastifyRequest } from 'fastify';
import { getOrgUnitById } from '@interactors';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { AuthenticatedRequest } from '@types';

export async function VIEW_ORG_UNIT(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
    const { id } = request.params;
    const { workspaceId } = (request as AuthenticatedRequest).decodedToken || {};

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
    const result = await getOrgUnitById({
      id,
      workspaceId,
    });

    // -----------------------------
    //  RESPONSE
    // -----------------------------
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
        message: error?.message || 'Failed to fetch org unit',
      },
    });
  }
}
