import { FastifyReply, FastifyRequest } from 'fastify';

import { queryRequestInfo } from '@mappers';
import { getWorkspaceLogo } from '@interactors';
import { Logger, handleResponse, responseType } from '@helpers';

export async function GET_LOGO(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
    const { workspaceId } = queryRequestInfo(request);
    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await getWorkspaceLogo(workspaceId);
    // -----------------------------

    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType?.OK, {
      data: {
        workspaceLogo: result,
      },
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: {
        message: responseType?.INTERNAL_SERVER_ERROR,
      },
    });
  }
}
