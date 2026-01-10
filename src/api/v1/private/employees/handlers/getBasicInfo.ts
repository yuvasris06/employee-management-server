import { FastifyReply, FastifyRequest } from 'fastify';
import { Logger, handleResponse, responseType } from '@helpers';
import { getEmployeeBasicInfoByWorkspace } from '@interactors';
import { queryRequestInfo } from '@mappers';

export async function GET_EMPLOYEE_BASIC_INFO(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    const { workspaceId } = queryRequestInfo(request);

    if (!workspaceId || workspaceId.trim() === '') {
      return handleResponse(request, reply, responseType?.BAD_REQUEST, {
        error: {
          message: 'Workspace ID is required',
        },
      });
    }

    const result = await getEmployeeBasicInfoByWorkspace(workspaceId);

    return handleResponse(request, reply, responseType?.OK, {
      data: result,
    });
  } catch (error: any) {
    Logger.error(request, error.message, error);
    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Failed to fetch employee basic information',
      },
    });
  }
}
