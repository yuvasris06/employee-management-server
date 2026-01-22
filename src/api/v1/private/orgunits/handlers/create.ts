import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { createOrgUnit } from '@interactors';
import { postRequestInfo } from '@mappers';

export async function CREATE_ORG_UNIT(
  request: FastifyRequest<{ 
    Body: { 
      name: string; 
      description?: string; 
      parentOrgUnitId?: string | null;
      unitType?: string;
      displayAsPersonCard?: boolean;
      hierarchyLevel?: number;
      metadata?: object;
    } 
  }>,
  reply: FastifyReply
): Promise<void> {
  try {
    // -----------------------------
    //  MAPPERS
    // -----------------------------
    const { workspaceId, decodedToken } = postRequestInfo(request);
    const { 
      name, 
      description, 
      parentOrgUnitId,
      unitType,
      displayAsPersonCard,
      hierarchyLevel,
      metadata
    } = request.body;
    
    // Convert empty string to null for parentOrgUnitId
    const normalizedParentOrgUnitId = parentOrgUnitId === '' || parentOrgUnitId === undefined ? null : parentOrgUnitId;

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await createOrgUnit({
      workspaceId,
      name,
      description,
      parentOrgUnitId: normalizedParentOrgUnitId,
      unitType,
      displayAsPersonCard,
      hierarchyLevel,
      metadata,
      createdBy: decodedToken?.userId || '',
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
        message: error?.message || 'Org unit creation failed',
      },
    });
  }
}
