import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { getMasterUserRoles } from '@interactors';
import { queryRequestInfo } from '@mappers';

export async function GET_MASTER_USER_ROLES(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
    queryRequestInfo(request);

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await getMasterUserRoles();
    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType.OK, {
      data: {
        masterUserRoles: result,
      },
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: {
        message: 'Failed to fetch user roles',
      },
    });
  }
}
