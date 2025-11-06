import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { editEmployeeById } from '@interactors';
import { postRequestInfo } from '@mappers';

export async function EDIT_EMPLOYEE(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPERS
    // -----------------------------
    const { id } = request.params as { id: string };

    // Extract workspaceId & user info from token (same as create.ts)
    const { workspaceId, decodedToken, ...rest } = postRequestInfo(request);

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    //Pass updated_by and workspaceId to interactor
    const result = await editEmployeeById(id, {
      ...rest,
      ...(request.body as any),
      updated_by: decodedToken?.userId,
      workspaceId,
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
      error: { message: error?.message || 'Employee update failed' },
    });
  }
}
