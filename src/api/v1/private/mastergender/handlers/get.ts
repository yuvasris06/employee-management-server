import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { getMasterGenders } from '@interactors';
import { queryRequestInfo } from '@mappers';

export async function GET_MASTER_GENDER(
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
    const result = await getMasterGenders();

    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType.OK, {
      data: {
        masterGenders: result,
      },
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: {
        message: responseType.INTERNAL_SERVER_ERROR,
      },
    });
  }
}
