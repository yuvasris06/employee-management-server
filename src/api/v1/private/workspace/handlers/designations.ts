import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { queryRequestInfo } from '@mappers';
import { getWorkspaceDesignations } from '@interactors';

export async function GET_DESIGNATIONS(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
    const { workspaceId } = queryRequestInfo(request);
    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const designations = await getWorkspaceDesignations(workspaceId);
    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType.OK, {
      data: {
        designations,
      },
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: responseType.INTERNAL_SERVER_ERROR },
    });
  }
}
