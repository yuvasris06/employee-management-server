import { FastifyReply, FastifyRequest } from 'fastify';
import { queryRequestInfo } from '@mappers';
import { getAnnouncements } from '@interactors';
import { Logger, handleResponse, responseType } from '@helpers';
import { preparePagination } from '@serializers';

export async function GET_ANNOUNCEMENTS(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
    const { search, offset, limit, url, ...rest } = queryRequestInfo(request);
    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await getAnnouncements({
      search,
      offset,
      limit,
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
    // -----------------------------
    //  ERROR HANDLING
    // -----------------------------
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Failed to fetch announcements',
      },
    });
  }
}

