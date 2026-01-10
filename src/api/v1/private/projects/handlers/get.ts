import { FastifyReply, FastifyRequest } from 'fastify';
import { queryRequestInfo } from '@mappers';
import { getProjects } from '@interactors';
import { Logger, handleResponse, responseType } from '@helpers';
import { preparePagination } from '@serializers';

export async function GET_PROJECTS(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
    let { search, offset, limit, url, ...rest } = queryRequestInfo(request);

    // Enforce pagination limits for security and performance
    const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const safeOffset = Math.max(Number(offset) || 0, 0);

    // Use safe values
    offset = safeOffset;
    limit = safeLimit;

    // Log what we receive from mapper (using Logger for production)
    Logger.debug(
      request,
      `Query params received: offset=${offset}, limit=${limit}, search=${search}, hasFilter=${!!(rest as any).filter}`
    );

    // Extract filter from rest (Fastify should parse filter[status] into filter.status)
    // If filter is not nested, try to extract it manually
    let filter = (rest as any).filter;
    if (!filter) {
      // Try to extract from flat keys like 'filter[status]'
      const flatFilter: any = {};
      Object.keys(rest).forEach(key => {
        if (key.startsWith('filter[') && key.endsWith(']')) {
          const filterKey = key.match(/filter\[(.*?)\]/)?.[1];
          if (filterKey) {
            if (!flatFilter[filterKey]) {
              flatFilter[filterKey] = [];
            }
            const value = (rest as any)[key];
            if (Array.isArray(value)) {
              flatFilter[filterKey].push(...value);
            } else {
              flatFilter[filterKey].push(value);
            }
          }
        }
      });
      if (Object.keys(flatFilter).length > 0) {
        filter = flatFilter;
        Logger.debug(
          request,
          `Manually extracted filter from flat keys: ${JSON.stringify(filter)}`
        );
      }
    }

    // Ensure filter.status and filter.priority are arrays (even if single value)
    if (filter) {
      if (filter.status && !Array.isArray(filter.status)) {
        filter.status = [filter.status];
      }
      if (filter.priority && !Array.isArray(filter.priority)) {
        filter.priority = [filter.priority];
      }
      Logger.debug(request, `Normalized filter (ensured arrays): ${JSON.stringify(filter)}`);
    }

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    // Remove filter from rest if we extracted it manually, and pass it explicitly
    const { filter: _, ...restWithoutFilter } = rest as any;
    const result = await getProjects({
      search,
      offset,
      limit,
      filter: filter || (rest as any).filter,
      ...restWithoutFilter,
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
    // -----------------------------
    //  ERROR HANDLING
    // -----------------------------
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Failed to fetch projects',
      },
    });
  }
}
