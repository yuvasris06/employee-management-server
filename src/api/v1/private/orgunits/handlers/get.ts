import { FastifyReply, FastifyRequest } from 'fastify';
import { queryRequestInfo } from '@mappers';
import { getOrgUnits } from '@interactors';
import { Logger, handleResponse, responseType } from '@helpers';
import { preparePagination } from '@serializers';

export async function GET_ORG_UNITS(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
    const { search, offset, limit, url, workspaceId, ...rest } = queryRequestInfo(request);
    
    // Extract parentOrgUnitId from query if present
    const parentOrgUnitId = (request.query as any)?.parentOrgUnitId;
    
    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await getOrgUnits({
      search,
      offset,
      limit,
      workspaceId,
      parentOrgUnitId: parentOrgUnitId === 'null' ? null : parentOrgUnitId,
      ...rest,
    });
    
    // -----------------------------
    //  SERIALIZER
    // -----------------------------
    const data = preparePagination({
      result,
      url,
      offset,
      limit,
    });
    
    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType?.OK, {
      data,
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Failed to fetch org units',
      },
    });
  }
}
