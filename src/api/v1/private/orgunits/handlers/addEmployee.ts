import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { createOrgUnitEmployee } from '@interactors';
import { postRequestInfo } from '@mappers';

export async function ADD_EMPLOYEE_TO_ORG_UNIT(
  request: FastifyRequest<{
    Body: {
      orgUnitId: string;
      employeeId: string;
      managerId?: string;
      isPrimary?: boolean;
      effectiveFrom?: string;
      effectiveTo?: string;
    };
  }>,
  reply: FastifyReply
): Promise<void> {
  try {
    // -----------------------------
    //  MAPPERS
    // -----------------------------
    const { workspaceId, decodedToken } = postRequestInfo(request);
    const { orgUnitId, employeeId, managerId, isPrimary, effectiveFrom, effectiveTo } =
      request.body;

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await createOrgUnitEmployee({
      workspaceId,
      orgUnitId,
      employeeId,
      managerId: managerId || undefined, // Include managerId if provided
      isPrimary: isPrimary ?? false,
      effectiveFrom,
      effectiveTo,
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
        message: error?.message || 'Failed to add employee to org unit',
      },
    });
  }
}
