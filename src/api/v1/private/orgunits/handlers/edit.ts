import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { updateOrgUnit } from '@interactors';
import { AuthenticatedRequest } from '@types';

export async function EDIT_ORG_UNIT(
  request: FastifyRequest<{
    Params: { id: string };
    Body: {
      name?: string;
      description?: string;
      parentOrgUnitId?: string | null;
      isActive?: boolean;
    };
  }>,
  reply: FastifyReply
): Promise<void> {
  try {
    // -----------------------------
    //  MAPPERS
    // -----------------------------
    const { id } = request.params;
    const decodedToken = (request as AuthenticatedRequest).decodedToken;
    const workspaceId = decodedToken?.workspaceId;
    const { name, description, parentOrgUnitId, isActive } = request.body;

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
    const result = await updateOrgUnit(id, workspaceId, {
      name,
      description,
      parentOrgUnitId: parentOrgUnitId === null ? undefined : parentOrgUnitId,
      isActive,
      updatedBy: decodedToken?.userId || '',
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
        message: error?.message || 'Org unit update failed',
      },
    });
  }
}
