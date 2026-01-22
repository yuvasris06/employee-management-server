import { FastifyReply, FastifyRequest } from 'fastify';
import { getOrgUnitTree } from '@interactors';
import { Logger, handleResponse, responseType } from '@helpers';
import { queryRequestInfo } from '@mappers';

export async function GET_ORG_UNIT_TREE(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
    const { workspaceId } = queryRequestInfo(request);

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
    const result = await getOrgUnitTree(workspaceId);

    console.log('📊 Tree handler - result:', result);
    console.log('📊 Tree handler - result type:', typeof result);
    console.log('📊 Tree handler - result isArray:', Array.isArray(result));
    console.log('📊 Tree handler - result length:', Array.isArray(result) ? result.length : 'N/A');

    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType?.OK, {
      data: result || [], // Ensure it's always an array
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Failed to fetch org unit tree',
      },
    });
  }
}
