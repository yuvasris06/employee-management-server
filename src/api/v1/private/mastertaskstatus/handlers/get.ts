import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { getMasterTaskStatuses } from '@interactors';
import { queryRequestInfo } from '@mappers';

export async function GET_MASTER_TASK_STATUS(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    queryRequestInfo(request);

    const result = await getMasterTaskStatuses();

    return handleResponse(request, reply, responseType.OK, {
      data: {
        masterTaskStatuses: result,
      },
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Failed to fetch task statuses',
      },
    });
  }
}
