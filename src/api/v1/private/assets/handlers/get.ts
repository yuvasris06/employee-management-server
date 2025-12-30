import { FastifyReply, FastifyRequest } from 'fastify';

import { queryRequestInfo } from '@mappers';
import { getAssets } from '@interactors';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { preparePagination } from '@serializers';

export async function GET_ASSETS(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPER
    // -----------------------------
    const { search, offset, limit, url, ...rest } = queryRequestInfo(request);
    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await getAssets({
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
        message: error?.message || 'Failed to fetch assets',
      },
    });
  }
}
