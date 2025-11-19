import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { queryRequestInfo } from '@mappers';
import { getWorkspaceDepartments } from '@interactors';

export async function GET_DEPARTMENTS(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
    const { workspaceId } = queryRequestInfo(request);
    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const departments = await getWorkspaceDepartments(workspaceId);
    console.log('departments:', departments)
    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType.OK, {
      data: {
        departments,
      },
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: { message: responseType.INTERNAL_SERVER_ERROR },
    });
  }
}


